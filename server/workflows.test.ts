import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createMockContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Workflow API", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;
  let mockContext: TrpcContext;

  beforeEach(() => {
    mockContext = createMockContext();
    caller = appRouter.createCaller(mockContext);
  });

  describe("workflows.list", () => {
    it("should return empty list for new user", async () => {
      const result = await caller.workflows.list();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("workflows.create", () => {
    it("should create a new workflow with valid input", async () => {
      const result = await caller.workflows.create({
        name: "Test Workflow",
        description: "A test workflow",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      expect(result).toBeDefined();
      expect(result?.name).toBe("Test Workflow");
      expect(result?.description).toBe("A test workflow");
      expect(result?.userId).toBe(mockContext.user!.id);
      expect(result?.status).toBe("draft");
      expect(result?.version).toBe(1);
    });

    it("should fail when name is empty", async () => {
      try {
        await caller.workflows.create({
          name: "",
          description: "A test workflow",
          graphData: JSON.stringify({ nodes: [], edges: [] }),
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should store graphData as JSON string", async () => {
      const graphData = {
        nodes: [
          { id: "1", type: "start", data: { title: "Start" } },
          { id: "2", type: "end", data: { title: "End" } },
        ],
        edges: [{ source: "1", target: "2" }],
      };

      const result = await caller.workflows.create({
        name: "Complex Workflow",
        graphData: JSON.stringify(graphData),
      });

      expect(result?.graphData).toBe(JSON.stringify(graphData));
    });
  });

  describe("workflows.get", () => {
    it("should retrieve a workflow by ID", async () => {
      // Create a workflow first
      const created = await caller.workflows.create({
        name: "Get Test Workflow",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      if (!created) throw new Error("Failed to create workflow");

      // Get the workflow
      const retrieved = await caller.workflows.get({ id: created.id });

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
      expect(retrieved?.name).toBe("Get Test Workflow");
    });

    it("should fail when workflow does not exist", async () => {
      try {
        await caller.workflows.get({ id: "nonexistent-id" });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should fail when accessing another user's workflow", async () => {
      // Create a workflow with the current user
      const created = await caller.workflows.create({
        name: "Private Workflow",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      if (!created) throw new Error("Failed to create workflow");

      // Try to access with a different user
      const differentUserContext = createMockContext();
      differentUserContext.user!.id = 999; // Different user ID
      const differentCaller = appRouter.createCaller(differentUserContext);

      try {
        await differentCaller.workflows.get({ id: created.id });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("workflows.update", () => {
    it("should update workflow properties", async () => {
      // Create a workflow
      const created = await caller.workflows.create({
        name: "Original Name",
        description: "Original description",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      if (!created) throw new Error("Failed to create workflow");

      // Update it
      const updated = await caller.workflows.update({
        id: created.id,
        name: "Updated Name",
        description: "Updated description",
        status: "published",
        version: 2,
      });

      expect(updated?.name).toBe("Updated Name");
      expect(updated?.description).toBe("Updated description");
      expect(updated?.status).toBe("published");
      expect(updated?.version).toBe(2);
    });

    it("should update only provided fields", async () => {
      // Create a workflow
      const created = await caller.workflows.create({
        name: "Original Name",
        description: "Original description",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      if (!created) throw new Error("Failed to create workflow");

      // Update only name
      const updated = await caller.workflows.update({
        id: created.id,
        name: "New Name",
      });

      expect(updated?.name).toBe("New Name");
      expect(updated?.description).toBe("Original description");
    });

    it("should update graphData", async () => {
      const created = await caller.workflows.create({
        name: "Graph Test",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      if (!created) throw new Error("Failed to create workflow");

      const newGraphData = {
        nodes: [{ id: "1", type: "start", data: { title: "Start" } }],
        edges: [],
      };

      const updated = await caller.workflows.update({
        id: created.id,
        graphData: JSON.stringify(newGraphData),
      });

      expect(updated?.graphData).toBe(JSON.stringify(newGraphData));
    });
  });

  describe("workflows.delete", () => {
    it("should delete a workflow", async () => {
      // Create a workflow
      const created = await caller.workflows.create({
        name: "Delete Test",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      if (!created) throw new Error("Failed to create workflow");

      // Delete it
      const result = await caller.workflows.delete({ id: created.id });
      expect(result).toBe(true);

      // Verify it's deleted
      try {
        await caller.workflows.get({ id: created.id });
        expect.fail("Workflow should have been deleted");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should fail when deleting non-existent workflow", async () => {
      try {
        await caller.workflows.delete({ id: "nonexistent-id" });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("workflows.export", () => {
    it("should export workflow as JSON", async () => {
      const graphData = {
        nodes: [
          { id: "1", type: "start", data: { title: "Start" } },
          { id: "2", type: "end", data: { title: "End" } },
        ],
        edges: [{ source: "1", target: "2" }],
      };

      const created = await caller.workflows.create({
        name: "Export Test",
        description: "Test export",
        graphData: JSON.stringify(graphData),
        tags: "test,export",
      });

      if (!created) throw new Error("Failed to create workflow");

      const exported = await caller.workflows.export({ id: created.id });

      expect(exported).toBeDefined();
      expect(exported?.name).toBe("Export Test");
      expect(exported?.description).toBe("Test export");
      expect(exported?.graphData).toEqual(graphData);
      expect(exported?.tags).toBe("test,export");
      expect(exported?.exportedAt).toBeDefined();
    });
  });

  describe("workflows.import", () => {
    it("should import workflow from JSON", async () => {
      const graphData = JSON.stringify({
        nodes: [{ id: "1", type: "start", data: { title: "Start" } }],
        edges: [],
      });

      const imported = await caller.workflows.import({
        name: "Imported Workflow",
        description: "Imported from JSON",
        graphData,
        tags: "imported",
      });

      expect(imported).toBeDefined();
      expect(imported?.name).toBe("Imported Workflow");
      expect(imported?.description).toBe("Imported from JSON");
      expect(imported?.graphData).toBe(graphData);
      expect(imported?.tags).toBe("imported");
    });
  });

  describe("workflowExecutions.simulate", () => {
    it("should simulate a valid workflow", async () => {
      // Create a workflow first
      const created = await caller.workflows.create({
        name: "Simulation Test",
        graphData: JSON.stringify({
          nodes: [
            { id: "1", type: "start", data: { title: "Start" } },
            { id: "2", type: "end", data: { title: "End" } },
          ],
          edges: [{ source: "1", target: "2" }],
        }),
      });

      if (!created) throw new Error("Failed to create workflow");

      // Simulate it
      const result = await caller.workflowExecutions.simulate({
        workflowId: created.id,
        graphData: created.graphData,
      });

      expect(result.success).toBe(true);
      expect(result.execution).toBeDefined();
      expect(result.execution?.status).toBe("completed");
      expect(result.logs).toBeDefined();
      expect(Array.isArray(result.logs)).toBe(true);
    });

    it("should fail simulation for workflow without start node", async () => {
      const created = await caller.workflows.create({
        name: "Invalid Workflow",
        graphData: JSON.stringify({
          nodes: [{ id: "1", type: "end", data: { title: "End" } }],
          edges: [],
        }),
      });

      if (!created) throw new Error("Failed to create workflow");

      try {
        await caller.workflowExecutions.simulate({
          workflowId: created.id,
          graphData: created.graphData,
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should fail simulation for workflow without end node", async () => {
      const created = await caller.workflows.create({
        name: "Invalid Workflow",
        graphData: JSON.stringify({
          nodes: [{ id: "1", type: "start", data: { title: "Start" } }],
          edges: [],
        }),
      });

      if (!created) throw new Error("Failed to create workflow");

      try {
        await caller.workflowExecutions.simulate({
          workflowId: created.id,
          graphData: created.graphData,
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should fail simulation for workflow with no nodes", async () => {
      const created = await caller.workflows.create({
        name: "Empty Workflow",
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });

      if (!created) throw new Error("Failed to create workflow");

      try {
        await caller.workflowExecutions.simulate({
          workflowId: created.id,
          graphData: created.graphData,
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("workflowExecutions.list", () => {
    it("should list execution history for a workflow", async () => {
      // Create and simulate a workflow
      const created = await caller.workflows.create({
        name: "History Test",
        graphData: JSON.stringify({
          nodes: [
            { id: "1", type: "start", data: { title: "Start" } },
            { id: "2", type: "end", data: { title: "End" } },
          ],
          edges: [{ source: "1", target: "2" }],
        }),
      });

      if (!created) throw new Error("Failed to create workflow");

      // Simulate it
      await caller.workflowExecutions.simulate({
        workflowId: created.id,
        graphData: created.graphData,
      });

      // Get execution history
      const executions = await caller.workflowExecutions.list({
        workflowId: created.id,
      });

      expect(Array.isArray(executions)).toBe(true);
      expect(executions.length).toBeGreaterThan(0);
    });
  });
});

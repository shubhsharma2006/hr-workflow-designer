import { z } from "zod";
import { nanoid } from "nanoid";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createWorkflow,
  getWorkflowById,
  getUserWorkflows,
  updateWorkflow,
  deleteWorkflow,
  getWorkflowFiles,
  deleteWorkflowFile,
  createWorkflowExecution,
  getWorkflowExecutions,
  updateWorkflowExecution,
} from "../db";
import { storagePut } from "../storage";

export const workflowRouter = router({
  // List all workflows for the current user
  list: protectedProcedure.query(({ ctx }) => {
    return getUserWorkflows(ctx.user.id);
  }),

  // Get a specific workflow by ID
  get: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.id);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }
      return workflow;
    }),

  // Create a new workflow
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Workflow name is required"),
        description: z.string().optional(),
        graphData: z.string(),
        tags: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflowId = nanoid();
      return createWorkflow({
        id: workflowId,
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        graphData: input.graphData,
        tags: input.tags,
      });
    }),

  // Update an existing workflow
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        graphData: z.string().optional(),
        status: z.enum(["draft", "published", "archived"]).optional(),
        version: z.number().optional(),
        tags: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.id);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const { id, ...updateData } = input;
      return updateWorkflow(id, updateData);
    }),

  // Delete a workflow
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.id);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Delete associated files
      const files = await getWorkflowFiles(input.id);
      for (const file of files) {
        await deleteWorkflowFile(file.id);
      }

      return deleteWorkflow(input.id);
    }),

  // Export workflow as JSON
  export: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.id);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return {
        id: workflow.id,
        name: workflow.name,
        description: workflow.description,
        graphData: JSON.parse(workflow.graphData),
        tags: workflow.tags,
        exportedAt: new Date(),
      };
    }),

  // Import workflow from JSON
  import: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        graphData: z.string(),
        tags: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflowId = nanoid();
      return createWorkflow({
        id: workflowId,
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        graphData: input.graphData,
        tags: input.tags,
      });
    }),
});

export const workflowFileRouter = router({
  // Get files for a workflow
  list: protectedProcedure
    .input(z.object({ workflowId: z.string() }))
    .query(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return getWorkflowFiles(input.workflowId);
    }),

  // Upload a file to a workflow
  upload: protectedProcedure
    .input(
      z.object({
        workflowId: z.string(),
        fileName: z.string(),
        mimeType: z.string(),
        fileData: z.string(), // Base64 encoded file data
        purpose: z.enum(["attachment", "export", "import", "backup"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      try {
        // Convert base64 to buffer
        const buffer = Buffer.from(input.fileData, "base64");
        const fileSize = buffer.length;

        // Upload to storage
        const storageKey = `workflows/${input.workflowId}/${nanoid()}-${input.fileName}`;
        const { url } = await storagePut(storageKey, buffer, input.mimeType);

        // Create file record in database
        const fileId = nanoid();
        const { createWorkflowFile } = await import("../db");
        return createWorkflowFile({
          id: fileId,
          workflowId: input.workflowId,
          userId: ctx.user.id,
          fileName: input.fileName,
          mimeType: input.mimeType,
          fileSize,
          storageKey,
          fileUrl: url,
          purpose: input.purpose,
        });
      } catch (error) {
        console.error("File upload error:", error);
        throw new Error("Failed to upload file");
      }
    }),

  // Delete a file
  delete: protectedProcedure
    .input(z.object({ fileId: z.string(), workflowId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return deleteWorkflowFile(input.fileId);
    }),
});

export const workflowExecutionRouter = router({
  // Get execution history for a workflow
  list: protectedProcedure
    .input(z.object({ workflowId: z.string() }))
    .query(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return getWorkflowExecutions(input.workflowId);
    }),

  // Create a new workflow execution (simulation)
  simulate: protectedProcedure
    .input(
      z.object({
        workflowId: z.string(),
        graphData: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const workflow = await getWorkflowById(input.workflowId);
      if (!workflow) {
        throw new Error("Workflow not found");
      }
      // Verify ownership
      if (workflow.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const executionId = nanoid();
      const startTime = Date.now();

      try {
        // Parse the graph data
        const graphData = JSON.parse(input.graphData);

        // Validate workflow structure
        if (!graphData.nodes || graphData.nodes.length === 0) {
          throw new Error("Workflow has no nodes");
        }

        const hasStart = graphData.nodes.some((n: any) => n.type === "start");
        const hasEnd = graphData.nodes.some((n: any) => n.type === "end");

        if (!hasStart) {
          throw new Error("Workflow must have a Start node");
        }
        if (!hasEnd) {
          throw new Error("Workflow must have an End node");
        }

        // Simulate execution
        const logs: any[] = [];
        let currentNode = graphData.nodes.find((n: any) => n.type === "start");
        let stepNumber = 1;

        while (currentNode && currentNode.type !== "end") {
          logs.push({
            stepNumber,
            nodeId: currentNode.id,
            nodeType: currentNode.type,
            nodeTitle: currentNode.data?.title || currentNode.type,
            status: "completed",
            message: `Executed ${currentNode.type} node`,
            timestamp: new Date().toISOString(),
          });

          // Find next node
          const edge = graphData.edges.find((e: any) => e.source === currentNode.id);
          if (!edge) break;

          currentNode = graphData.nodes.find((n: any) => n.id === edge.target);
          stepNumber++;
        }

        // Add end node
        if (currentNode && currentNode.type === "end") {
          logs.push({
            stepNumber,
            nodeId: currentNode.id,
            nodeType: "end",
            nodeTitle: currentNode.data?.title || "End",
            status: "completed",
            message: "Workflow completed",
            timestamp: new Date().toISOString(),
          });
        }

        const duration = Date.now() - startTime;

        // Create execution record
        const execution = await createWorkflowExecution({
          id: executionId,
          workflowId: input.workflowId,
          userId: ctx.user.id,
          status: "completed",
          result: JSON.stringify({ success: true, nodeCount: graphData.nodes.length }),
          logs: JSON.stringify(logs),
          duration,
          startedAt: new Date(startTime),
          completedAt: new Date(),
        });

        return {
          success: true,
          execution,
          logs,
        };
      } catch (error) {
        const duration = Date.now() - startTime;
        const errorMessage = error instanceof Error ? error.message : "Unknown error";

        // Create failed execution record
        await createWorkflowExecution({
          id: executionId,
          workflowId: input.workflowId,
          userId: ctx.user.id,
          status: "failed",
          errorMessage,
          duration,
          startedAt: new Date(startTime),
          completedAt: new Date(),
        });

        throw error;
      }
    }),
});

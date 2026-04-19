import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createAuthContext(user: AuthenticatedUser): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("JWT Authentication", () => {
  let testUserId: number;
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = "TestPassword123!@#";
  const testName = "Test User";

  beforeAll(async () => {
    // Cleanup before tests
    const db = await getDb();
    if (db) {
      await db.delete(users).where(eq(users.email, testEmail));
    }
  });

  afterAll(async () => {
    // Cleanup after tests
    const db = await getDb();
    if (db) {
      await db.delete(users).where(eq(users.email, testEmail));
    }
  });

  describe("auth.signup", () => {
    it("should create a new user with valid email and password", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.signup({
        email: testEmail,
        name: testName,
        password: testPassword,
      });

      expect(result).toHaveProperty("user");
      expect(result).toHaveProperty("accessToken");
      expect(result).toHaveProperty("refreshToken");
      expect(result.user.email).toBe(testEmail);
      expect(result.user.name).toBe(testName);

      testUserId = result.user.id;
    });

    it("should fail with invalid email", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.auth.signup({
          email: "invalid-email",
          name: testName,
          password: testPassword,
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Invalid email");
      }
    });

    it("should fail with weak password", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.auth.signup({
          email: `weak-${Date.now()}@example.com`,
          name: testName,
          password: "weak",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Password must be at least 8 characters");
      }
    });

    it("should fail if email already exists", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.auth.signup({
          email: testEmail,
          name: "Another User",
          password: testPassword,
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Email already registered");
      }
    });
  });

  describe("auth.login", () => {
    it("should login with correct email and password", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.login({
        email: testEmail,
        password: testPassword,
      });

      expect(result).toHaveProperty("user");
      expect(result).toHaveProperty("accessToken");
      expect(result).toHaveProperty("refreshToken");
      expect(result.user.email).toBe(testEmail);
    });

    it("should fail with incorrect password", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.auth.login({
          email: testEmail,
          password: "WrongPassword123!@#",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Invalid email or password");
      }
    });

    it("should fail with non-existent email", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.auth.login({
          email: "nonexistent@example.com",
          password: testPassword,
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Invalid email or password");
      }
    });
  });

  describe("auth.refresh", () => {
    let refreshToken: string;

    it("should get refresh token from login", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.login({
        email: testEmail,
        password: testPassword,
      });

      refreshToken = result.refreshToken;
      expect(refreshToken).toBeTruthy();
    });

    it("should refresh access token with valid refresh token", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.refresh({
        refreshToken,
      });

      expect(result).toHaveProperty("accessToken");
      expect(result).toHaveProperty("refreshToken");
      expect(result.accessToken).not.toBe(refreshToken);
    });

    it("should fail with invalid refresh token", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.auth.refresh({
          refreshToken: "invalid-token",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Invalid refresh token");
      }
    });
  });

  describe("auth.requestPasswordReset", () => {
    it("should return success for existing email (without revealing if email exists)", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.requestPasswordReset({
        email: testEmail,
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain("If email exists");
      expect(result).not.toHaveProperty("resetToken");
    });

    it("should return success for non-existent email (security: don't reveal)", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.requestPasswordReset({
        email: "nonexistent@example.com",
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain("If email exists");
    });
  });

  describe("auth.changePassword", () => {
    let authenticatedUser: AuthenticatedUser;

    beforeAll(async () => {
      // Create authenticated context
      authenticatedUser = {
        id: testUserId,
        openId: "test-openid",
        email: testEmail,
        name: testName,
        loginMethod: "jwt",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };
    });

    it("should change password with correct current password", async () => {
      const ctx = createAuthContext(authenticatedUser);
      const caller = appRouter.createCaller(ctx);

      const newPassword = "NewPassword456!@#";

      const result = await caller.auth.changePassword({
        currentPassword: testPassword,
        newPassword,
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain("Password changed successfully");

      // Verify new password works
      const loginCtx = createPublicContext();
      const loginCaller = appRouter.createCaller(loginCtx);

      const loginResult = await loginCaller.auth.login({
        email: testEmail,
        password: newPassword,
      });

      expect(loginResult.user.email).toBe(testEmail);
    });

    it("should fail with incorrect current password", async () => {
      const ctx = createAuthContext(authenticatedUser);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.auth.changePassword({
          currentPassword: "WrongPassword123!@#",
          newPassword: "AnotherPassword789!@#",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Current password is incorrect");
      }
    });
  });

  describe("auth.logout", () => {
    it("should logout successfully", async () => {
      const authenticatedUser: AuthenticatedUser = {
        id: testUserId,
        openId: "test-openid",
        email: testEmail,
        name: testName,
        loginMethod: "jwt",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createAuthContext(authenticatedUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();

      expect(result.success).toBe(true);
    });
  });

  describe("auth.me", () => {
    it("should return null for unauthenticated user", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();

      expect(result).toBeNull();
    });

    it("should return current user for authenticated user", async () => {
      const authenticatedUser: AuthenticatedUser = {
        id: testUserId,
        openId: "test-openid",
        email: testEmail,
        name: testName,
        loginMethod: "jwt",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };

      const ctx = createAuthContext(authenticatedUser);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();

      expect(result).toEqual(authenticatedUser);
    });
  });
});

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, workflows, workflowFiles, workflowExecutions } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// Workflow Queries
// ============================================================================

export async function createWorkflow(data: {
  id: string;
  userId: number;
  name: string;
  description?: string;
  graphData: string;
  tags?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(workflows).values(data);
  return getWorkflowById(data.id);
}

export async function getWorkflowById(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(workflows).where(eq(workflows.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getUserWorkflows(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(workflows)
    .where(eq(workflows.userId, userId))
    .orderBy(workflows.updatedAt);
}

export async function updateWorkflow(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    graphData: string;
    status: 'draft' | 'published' | 'archived';
    version: number;
    tags: string;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { updatedAt: new Date() };
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.graphData !== undefined) updateData.graphData = data.graphData;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.version !== undefined) updateData.version = data.version;
  if (data.tags !== undefined) updateData.tags = data.tags;

  await db.update(workflows).set(updateData).where(eq(workflows.id, id));
  return getWorkflowById(id);
}

export async function deleteWorkflow(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(workflows).where(eq(workflows.id, id));
  return true;
}

// ============================================================================
// Workflow File Queries
// ============================================================================

export async function createWorkflowFile(data: {
  id: string;
  workflowId: string;
  userId: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  storageKey: string;
  fileUrl: string;
  purpose: 'attachment' | 'export' | 'import' | 'backup';
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const insertData: any = {
    id: data.id,
    workflowId: data.workflowId,
    userId: data.userId,
    fileName: data.fileName,
    mimeType: data.mimeType,
    fileSize: data.fileSize,
    storageKey: data.storageKey,
    fileUrl: data.fileUrl,
    purpose: data.purpose,
  };

  await db.insert(workflowFiles).values(insertData);
  return getWorkflowFileById(data.id);
}

export async function getWorkflowFileById(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(workflowFiles).where(eq(workflowFiles.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getWorkflowFiles(workflowId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(workflowFiles)
    .where(eq(workflowFiles.workflowId, workflowId))
    .orderBy(workflowFiles.createdAt);
}

export async function deleteWorkflowFile(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(workflowFiles).where(eq(workflowFiles.id, id));
  return true;
}

// ============================================================================
// Workflow Execution Queries
// ============================================================================

export async function createWorkflowExecution(data: {
  id: string;
  workflowId: string;
  userId: number;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
  errorMessage?: string;
  logs?: string;
  duration?: number;
  startedAt?: Date;
  completedAt?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const insertData: any = {
    id: data.id,
    workflowId: data.workflowId,
    userId: data.userId,
    status: data.status,
  };
  if (data.result !== undefined) insertData.result = data.result;
  if (data.errorMessage !== undefined) insertData.errorMessage = data.errorMessage;
  if (data.logs !== undefined) insertData.logs = data.logs;
  if (data.duration !== undefined) insertData.duration = data.duration;
  if (data.startedAt !== undefined) insertData.startedAt = data.startedAt;
  if (data.completedAt !== undefined) insertData.completedAt = data.completedAt;

  await db.insert(workflowExecutions).values(insertData);
  return getWorkflowExecutionById(data.id);
}

export async function getWorkflowExecutionById(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(workflowExecutions)
    .where(eq(workflowExecutions.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getWorkflowExecutions(workflowId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(workflowExecutions)
    .where(eq(workflowExecutions.workflowId, workflowId))
    .orderBy(workflowExecutions.createdAt);
}

export async function updateWorkflowExecution(
  id: string,
  data: Partial<{
    status: 'pending' | 'running' | 'completed' | 'failed';
    result: string;
    errorMessage: string;
    logs: string;
    duration: number;
    completedAt: Date;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {};
  if (data.status !== undefined) updateData.status = data.status;
  if (data.result !== undefined) updateData.result = data.result;
  if (data.errorMessage !== undefined) updateData.errorMessage = data.errorMessage;
  if (data.logs !== undefined) updateData.logs = data.logs;
  if (data.duration !== undefined) updateData.duration = data.duration;
  if (data.completedAt !== undefined) updateData.completedAt = data.completedAt;

  await db.update(workflowExecutions).set(updateData).where(eq(workflowExecutions.id, id));
  return getWorkflowExecutionById(id);
}


// ============================================================================
// JWT Authentication Queries
// ============================================================================

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createUserWithPassword(data: {
  email: string;
  name: string;
  passwordHash: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(users).values({
    email: data.email,
    name: data.name,
    passwordHash: data.passwordHash,
    loginMethod: "jwt",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  });

  return getUserByEmail(data.email);
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, userId));
}

export async function setPasswordResetToken(userId: number, resetToken: string, expiryDate: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ resetToken, resetTokenExpiry: expiryDate, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

export async function getUserByResetToken(resetToken: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(users)
    .where(eq(users.resetToken, resetToken))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function clearPasswordResetToken(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ resetToken: null, resetTokenExpiry: null, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

export async function verifyUserPassword(email: string, password: string): Promise<boolean> {
  const user = await getUserByEmail(email);
  if (!user || !user.passwordHash) return false;

  const { comparePassword } = await import("./_core/password");
  return comparePassword(password, user.passwordHash);
}

export async function updateUserLastSignIn(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, userId));
}

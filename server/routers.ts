import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { workflowRouter, workflowFileRouter, workflowExecutionRouter } from "./routers/workflows";
import { authRouter } from "./routers/auth";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: authRouter,

  workflows: workflowRouter,
  workflowFiles: workflowFileRouter,
  workflowExecutions: workflowExecutionRouter,
});

export type AppRouter = typeof appRouter;

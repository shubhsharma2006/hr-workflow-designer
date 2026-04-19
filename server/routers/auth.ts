import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { getSessionCookieOptions } from "../_core/cookies";
import { COOKIE_NAME } from "@shared/const";
import {
  getUserByEmail,
  createUserWithPassword,
  verifyUserPassword,
  updateUserLastSignIn,
  setPasswordResetToken,
  getUserByResetToken,
  clearPasswordResetToken,
  updateUserPassword,
  getUserById,
} from "../db";
import { verifyRefreshToken } from "../_core/jwt";
import { hashPassword, validatePasswordStrength, generateResetToken } from "../_core/password";
import { generateAccessToken, generateRefreshToken } from "../_core/jwt";

const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string(),
});

const passwordResetSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const changePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export const authRouter = router({
  /**
   * Get current authenticated user
   */
  me: publicProcedure.query((opts) => opts.ctx.user),

  /**
   * Logout current user
   */
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return {
      success: true,
    } as const;
  }),

  /**
   * Sign up a new user with email and password
   */
  signup: publicProcedure
    .input(signupSchema)
    .mutation(async ({ input }) => {
    // Check if user already exists
    const existingUser = await getUserByEmail(input.email);
    if (existingUser) {
      throw new TRPCError({
        code: "CONFLICT",
        message: "Email already registered",
      });
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(input.password);
    if (!passwordValidation.valid) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: passwordValidation.errors.join(", "),
      });
    }

    // Hash password
    const passwordHash = await hashPassword(input.password);

    // Create user
    const user = await createUserWithPassword({
      email: input.email,
      name: input.name,
      passwordHash,
    });

    if (!user) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create user",
      });
    }

    // Generate tokens
    const accessToken = await generateAccessToken({
      userId: user.id,
      email: user.email!,
      role: user.role,
    });

    const refreshToken = await generateRefreshToken({
      userId: user.id,
      email: user.email!,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }),

  /**
   * Login with email and password
   */
  login: publicProcedure.input(loginSchema).mutation(async ({ input }) => {
    // Get user by email
    const user = await getUserByEmail(input.email);
    if (!user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Invalid email or password",
      });
    }

    // Verify password
    const isPasswordValid = await verifyUserPassword(input.email, input.password);
    if (!isPasswordValid) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Invalid email or password",
      });
    }

    // Update last signed in
    await updateUserLastSignIn(user.id);

    // Generate tokens
    const accessToken = await generateAccessToken({
      userId: user.id,
      email: user.email!,
      role: user.role,
    });

    const refreshToken = await generateRefreshToken({
      userId: user.id,
      email: user.email!,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }),

  /**
   * Refresh access token using refresh token
   */
  refresh: publicProcedure
    .input(z.object({ refreshToken: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const decoded = await verifyRefreshToken(input.refreshToken);
        const user = await getUserById(decoded.userId);
        
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "User not found",
          });
        }

        // Generate new tokens
        const accessToken = await generateAccessToken({
          userId: user.id,
          email: user.email!,
          role: user.role,
        });

        const refreshToken = await generateRefreshToken({
          userId: user.id,
          email: user.email!,
          role: user.role,
        });

        return {
          accessToken,
          refreshToken,
        };
      } catch (error) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid refresh token",
        });
      }
    }),

  /**
   * Request password reset
   */
  requestPasswordReset: publicProcedure.input(passwordResetSchema).mutation(async ({ input }) => {
    const user = await getUserByEmail(input.email);
    if (!user) {
      // Don't reveal if email exists
      return { success: true, message: "If email exists, password reset link will be sent" };
    }

    // Generate reset token
    const resetToken = generateResetToken();
    const expiryDate = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    await setPasswordResetToken(user.id, resetToken, expiryDate);

    // TODO: Send email with reset link containing resetToken
    // In production, integrate with email service (SendGrid, AWS SES, etc.)
    // Email should contain: https://your-domain.com/reset-password?token={resetToken}
    
    return {
      success: true,
      message: "If email exists, password reset link will be sent",
    };
  }),

  /**
   * Reset password with token
   */
  resetPassword: publicProcedure.input(resetPasswordSchema).mutation(async ({ input }) => {
    const user = await getUserByResetToken(input.token);
    if (!user) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Invalid or expired reset token",
      });
    }

    // Check token expiry
    if (!user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Reset token has expired",
      });
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(input.password);
    if (!passwordValidation.valid) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: passwordValidation.errors.join(", "),
      });
    }

    // Hash new password
    const passwordHash = await hashPassword(input.password);

    // Update password and clear reset token
    await updateUserPassword(user.id, passwordHash);
    await clearPasswordResetToken(user.id);

    return {
      success: true,
      message: "Password reset successfully",
    };
  }),

  /**
   * Change password (requires authentication)
   */
  changePassword: protectedProcedure.input(changePasswordSchema).mutation(async ({ input, ctx }) => {
    const user = ctx.user;

    // Verify current password
    const isCurrentPasswordValid = await verifyUserPassword(user.email!, input.currentPassword);
    if (!isCurrentPasswordValid) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Current password is incorrect",
      });
    }

    // Validate new password strength
    const passwordValidation = validatePasswordStrength(input.newPassword);
    if (!passwordValidation.valid) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: passwordValidation.errors.join(", "),
      });
    }

    // Hash new password
    const passwordHash = await hashPassword(input.newPassword);

    // Update password
    await updateUserPassword(user.id, passwordHash);

    return {
      success: true,
      message: "Password changed successfully",
    };
  }),

  /**
   * Verify reset token
   */
  verifyResetToken: publicProcedure.input(z.object({ token: z.string() })).query(async ({ input }) => {
    const user = await getUserByResetToken(input.token);
    if (!user) {
      return { valid: false, message: "Invalid reset token" };
    }

    // Check token expiry
    if (!user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      return { valid: false, message: "Reset token has expired" };
    }

    return {
      valid: true,
      email: user.email,
    };
  }),
});

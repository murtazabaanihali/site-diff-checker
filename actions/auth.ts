"use server";

import { createOrGetUser } from "@/lib/auth";
import { AppError, ErrorCode } from "@/lib/errors";
import { logger } from "@/lib/logger";

export async function initUser() {
  try {
    logger.info("Initializing user session");

    const user = await createOrGetUser();

    if (!user) {
      throw new AppError(
        ErrorCode.UNAUTHORIZED,
        "Failed to create or get user",
        "User authentication failed",
      );
    }

    logger.info("User session initialized successfully", { userId: user.id });

    return {
      success: true,
      data: {
        userId: user.id,
        sessionId: user.sessionId,
      },
      message: "User session initialized successfully",
    };
  } catch (error) {
    logger.error(
      "Failed to initialize user session",
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      error instanceof Error
        ? error
        : new Error("Failed to initialize user session"),
    );

    if (error instanceof AppError) {
      return { success: false, error: error.userMessage };
    }

    return { success: false, error: "Failed to initialize user session" };
  }
}

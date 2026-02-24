"use server";

import { eq, desc, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { urls, checkHistory } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import {
  AppError,
  ErrorCode,
  createValidationError,
  createNotFoundError,
  createLimitExceededError,
} from "@/lib/errors";

const urlSchema = z.object({
  url: z.string().url().max(2048),
  label: z.string().max(255).optional(),
  tag: z.string().max(100).optional(),
});

export async function getUrls() {
  try {
    logger.debug("Fetching URLs for user");

    const user = await requireUser();

    const result = await db
      .select()
      .from(urls)
      .where(eq(urls.userId, user.id))
      .orderBy(desc(urls.updatedAt));

    logger.info("Successfully fetched URLs", {
      userId: user.id,
      count: result.length,
    });
    return { success: true, data: result };
  } catch (error) {
    logger.error(
      "Failed to fetch URLs",
      { error: error instanceof Error ? error.message : "Unknown error" },
      error instanceof Error ? error : new Error("Failed to fetch URLs"),
    );

    if (error instanceof AppError) {
      return { success: false, error: error.userMessage };
    }

    return { success: false, error: "Failed to fetch URLs" };
  }
}

export async function addUrl(formData: FormData) {
  try {
    logger.debug("Adding new URL");

    const user = await requireUser();

    const url = formData.get("url") as string;
    const label = formData.get("label") as string;
    const tag = formData.get("tag") as string;

    // Validate input
    if (!url || typeof url !== "string") {
      throw createValidationError("url", "URL is required");
    }

    const validatedData = urlSchema.parse({
      url,
      label: label || undefined,
      tag: tag || undefined,
    });
    logger.debug("URL validation passed", { url: validatedData.url });

    // Check if URL already exists for this user
    const existing = await db
      .select()
      .from(urls)
      .where(and(eq(urls.userId, user.id), eq(urls.url, validatedData.url)));

    if (existing.length > 0) {
      logger.warn("URL already exists for user", {
        userId: user.id,
        url: validatedData.url,
      });
      throw new AppError(
        ErrorCode.ALREADY_EXISTS,
        "URL already exists for this user",
        "This URL is already in your monitoring list.",
      );
    }

    // Check if we have reached the limit of 8 URLs for this user
    const userUrls = await db
      .select()
      .from(urls)
      .where(eq(urls.userId, user.id));

    if (userUrls.length >= 8) {
      logger.warn("URL limit exceeded for user", {
        userId: user.id,
        currentCount: userUrls.length,
      });
      throw createLimitExceededError(8, "URLs");
    }

    await db.insert(urls).values({
      ...validatedData,
      userId: user.id,
    });

    revalidatePath("/monitor");
    logger.info("URL added successfully", {
      userId: user.id,
      url: validatedData.url,
    });
    return { success: true };
  } catch (error) {
    logger.error(
      "Failed to add URL",
      {
        error: error instanceof Error ? error.message : "Unknown error",
        url: formData.get("url") as string,
      },
      error instanceof Error ? error : new Error("Failed to add URL"),
    );

    if (error instanceof AppError) {
      return { success: false, error: error.userMessage };
    }

    if (error instanceof z.ZodError) {
      const fieldErrors = error.issues
        .map((err) => `${err.path.join(".")}: ${err.message}`)
        .join(", ");
      return { success: false, error: `Invalid input: ${fieldErrors}` };
    }

    return { success: false, error: "Failed to add URL" };
  }
}

export async function deleteUrl(id: number) {
  try {
    logger.debug("Deleting URL", { urlId: id });

    const user = await requireUser();

    if (!id || typeof id !== "number") {
      throw createValidationError("id", "Valid URL ID is required");
    }

    // Ensure the URL belongs to the current user
    const urlToDelete = await db
      .select()
      .from(urls)
      .where(and(eq(urls.id, id), eq(urls.userId, user.id)))
      .limit(1);

    if (urlToDelete.length === 0) {
      logger.warn("URL not found for deletion", { userId: user.id, urlId: id });
      throw createNotFoundError("URL");
    }

    await db.delete(urls).where(eq(urls.id, id));
    revalidatePath("/monitor");

    logger.info("URL deleted successfully", {
      userId: user.id,
      urlId: id,
      url: urlToDelete[0].url,
    });
    return { success: true };
  } catch (error) {
    logger.error(
      "Failed to delete URL",
      {
        error: error instanceof Error ? error.message : "Unknown error",
        urlId: id,
      },
      error instanceof Error ? error : new Error("Failed to delete URL"),
    );

    if (error instanceof AppError) {
      return { success: false, error: error.userMessage };
    }

    return { success: false, error: "Failed to delete URL" };
  }
}

export async function getUrlHistory(urlId: number) {
  try {
    logger.debug("Fetching URL history", { urlId });

    const user = await requireUser();

    if (!urlId || typeof urlId !== "number") {
      throw createValidationError("urlId", "Valid URL ID is required");
    }

    // Ensure the URL belongs to the current user
    const urlExists = await db
      .select()
      .from(urls)
      .where(and(eq(urls.id, urlId), eq(urls.userId, user.id)))
      .limit(1);

    if (urlExists.length === 0) {
      logger.warn("URL not found for history fetch", {
        userId: user.id,
        urlId,
      });
      throw createNotFoundError("URL");
    }

    const result = await db
      .select()
      .from(checkHistory)
      .where(eq(checkHistory.urlId, urlId))
      .orderBy(desc(checkHistory.checkedAt))
      .limit(5);

    logger.info("Successfully fetched URL history", {
      userId: user.id,
      urlId,
      count: result.length,
    });
    return { success: true, data: result };
  } catch (error) {
    logger.error(
      "Failed to fetch URL history",
      {
        error: error instanceof Error ? error.message : "Unknown error",
        urlId,
      },
      error instanceof Error ? error : new Error("Failed to fetch URL history"),
    );

    if (error instanceof AppError) {
      return { success: false, error: error.userMessage };
    }

    return { success: false, error: "Failed to fetch URL history" };
  }
}

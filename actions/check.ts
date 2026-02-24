"use server";

import { eq, desc, and } from "drizzle-orm";
import * as cheerio from "cheerio";
import { diffLines } from "diff";
import OpenAI from "openai";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { urls, checkHistory } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import {
  AppError,
  createValidationError,
  createNotFoundError,
  createExternalApiError,
} from "@/lib/errors";
import { logger } from "@/lib/logger";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const checkSchema = z.object({
  urlId: z.number().int().positive(),
});

async function fetchWithWait(
  url: string,
  waitTime: number = 3000,
  retries: number = 3,
): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Determine if this is an API endpoint
      const isApi = url.includes("/api/") || url.includes(".json");

      // Set appropriate headers based on content type
      const headers: any = isApi
        ? {
            Accept: "application/json, text/plain, */*",
            "Accept-Language": "en-US,en;q=0.5",
            "Accept-Encoding": "gzip, deflate, br",
            Connection: "keep-alive",
          }
        : {
            Accept:
              "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.5",
            "Accept-Encoding": "gzip, deflate, br",
            DNT: "1",
            Connection: "keep-alive",
            "Upgrade-Insecure-Requests": "1",
          };

      // First fetch attempt
      logger.debug("Fetching URL", { url, isApi, headers, attempt });
      const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      let html = await response.text();

      // For dynamic content, wait and fetch again to get fully loaded content
      if (waitTime > 0 && !isApi) {
        await new Promise((resolve) => setTimeout(resolve, waitTime));

        try {
          const secondResponse = await fetch(url, {
            headers: {
              ...headers,
              "Cache-Control": "no-cache",
              Pragma: "no-cache",
            },
            signal: AbortSignal.timeout(30000),
          });

          if (secondResponse.ok) {
            const secondHtml = await secondResponse.text();
            // Use the second fetch if it has more content (likely more complete)
            if (secondHtml.length > html.length * 1.1) {
              html = secondHtml;
            }
          }
        } catch (secondError) {
          // If second fetch fails, use the first result
          logger.warn("Second fetch failed, using first result", {
            error:
              secondError instanceof Error
                ? secondError.message
                : "Unknown error",
          });
        }
      }

      return html;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Unknown error");
      logger.warn(`Fetch attempt ${attempt} failed`, {
        url,
        error: lastError.message,
        attempt,
        maxRetries: retries,
      });

      // If this is not the last attempt, wait before retrying
      if (attempt < retries) {
        const delayMs = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff, max 5s
        logger.debug(`Waiting ${delayMs}ms before retry`, { attempt, delayMs });
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  // All attempts failed
  logger.error("Failed to fetch URL after all retries", {
    url,
    error: lastError?.message || "Unknown error",
    attempts: retries,
  });
  throw lastError || new Error("Failed to fetch URL");
}

function extractReadableText(html: string): string {
  // Check if the content is JSON (for API responses)
  try {
    const jsonData = JSON.parse(html);
    // Convert JSON to consistent format (compact, no extra spaces)
    return JSON.stringify(jsonData);
  } catch {
    // Not JSON, treat as HTML
  }

  const $ = cheerio.load(html);

  // Remove script and style elements
  $("script, style, nav, header, footer, aside").remove();

  // Get text from main content areas, prioritize pricing-related content
  const mainText = $("main, article, .content, .main, #content, body").text();

  // Also look for pricing-specific elements
  const pricingText = $(
    ".price, .pricing, .cost, .amount, [data-price], .price-tag, .pricing-table",
  ).text();

  // Combine both texts
  const combinedText = (mainText + " " + pricingText).trim();

  // Clean up whitespace but preserve line breaks for better diff
  return combinedText
    .replace(/\s+/g, " ")
    .replace(/\n\s*\n/g, "\n")
    .trim();
}
function generateJsonDiff(oldContent: string, newContent: string): string {
  try {
    const oldData = JSON.parse(oldContent);
    const newData = JSON.parse(newContent);

    // Create a line-by-line comparison of the pretty-printed JSON
    const oldLines = JSON.stringify(oldData, null, 2).split("\n");
    const newLines = JSON.stringify(newData, null, 2).split("\n");

    const diff = [];

    // Simple line-by-line comparison
    let oldIndex = 0;
    let newIndex = 0;

    while (oldIndex < oldLines.length || newIndex < newLines.length) {
      const oldLine = oldIndex < oldLines.length ? oldLines[oldIndex] : null;
      const newLine = newIndex < newLines.length ? newLines[newIndex] : null;

      if (oldLine === newLine) {
        // Lines are the same, skip
        oldIndex++;
        newIndex++;
      } else if (oldLine === null) {
        // Only in new content
        diff.push(`+${newLine}`);
        newIndex++;
      } else if (newLine === null) {
        // Only in old content
        diff.push(`-${oldLine}`);
        oldIndex++;
      } else {
        // Lines are different
        diff.push(`-${oldLine}`);
        diff.push(`+${newLine}`);
        oldIndex++;
        newIndex++;
      }
    }

    return diff.join("\n");
  } catch {
    // Fallback to regular diff if JSON parsing fails
    return generateDiff(oldContent, newContent);
  }
}

function generateDiff(oldContent: string, newContent: string): string {
  const diff = diffLines(oldContent, newContent);

  // Only include changed lines (additions and deletions), not unchanged content
  const changedParts = diff.filter((part) => part.added || part.removed);

  if (changedParts.length === 0) {
    return ""; // No changes, return empty string
  }

  return changedParts
    .map((part) => {
      const prefix = part.added ? "+" : "-";
      // Split the value by lines and add prefix to each line
      const lines = part.value.split("\n");
      // Remove the last empty line if it exists (to avoid extra newlines)
      if (lines[lines.length - 1] === "") {
        lines.pop();
      }
      return lines.map((line) => prefix + line).join("\n");
    })
    .join("\n");
}

async function generateSummary(diff: string): Promise<string> {
  if (!diff.trim()) {
    return "No changes detected.";
  }

  try {
    logger.debug("Generating AI summary for diff", {
      diffLength: diff.length,
    });

    const response = await openai.chat.completions.create({
      model: "openrouter/auto",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant that summarizes website changes. 

IMPORTANT: Provide your summary directly in your response. Do not include reasoning, analysis, or meta-commentary about what you need to do. Just give the actual summary.

Your task:
1. Analyze the diff of website changes
2. Provide a concise, plain-English summary of what changed
3. Include specific examples if relevant
4. Keep it under 200 words
5. Focus only on the actual changes, not the process

Example format:
"The weather data updated: temperature decreased from 15.2°C to 14.7°C, wind speed dropped from 9.0 to 7.6 mph, and wind direction shifted from 230° to 222°. The timestamp advanced by 15 minutes."`,
        },
        {
          role: "user",
          content: `Here's a diff of website changes. Please summarize what changed:\n\n${diff}`,
        },
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    // Extract summary from response
    let summary = response.choices[0]?.message?.content || "";

    // If content is empty, try reasoning field (for reasoning models)
    if (!summary.trim()) {
      const reasoning = (response.choices[0]?.message as any)?.reasoning || "";
      // Extract the actual summary from reasoning text
      // Look for patterns that indicate the actual summary
      const summaryMatch = reasoning.match(
        /(?:The weather data updated:|The webpage changed:|Summary:|Changes:)([^*]*?)(?:\*\*|$)/i,
      );
      if (summaryMatch) {
        summary = summaryMatch[1].trim();
      } else {
        // Fallback: try to extract the last part of reasoning which might contain the actual summary
        const lastPart = reasoning
          .split("**Summarizing webpage changes**")
          .pop()
          ?.trim();
        if (lastPart && lastPart.length > 50) {
          summary = lastPart;
        } else {
          summary = reasoning;
        }
      }
    }

    // Clean up the summary
    summary = summary
      .replace(/\*\*[^*]*\*\*/g, "") // Remove bold markdown headers
      .replace(/I need to|I should|My aim is|I'm going to/g, "") // Remove meta-commentary
      .replace(/\s+/g, " ") // Clean up whitespace
      .trim();

    // If still empty or too short, use fallback
    if (!summary.trim() || summary.length < 20) {
      summary = "Changes detected in the webpage content.";
    }

    logger.info("AI summary generated successfully", {
      summaryLength: summary.length,
    });
    return summary;
  } catch (error) {
    logger.error(
      "Failed to generate AI summary",
      { error: error instanceof Error ? error.message : "Unknown error" },
      error instanceof Error
        ? error
        : new Error("AI summary generation failed"),
    );
    throw createExternalApiError("OpenAI", {
      originalError: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export async function checkUrl(urlId: number) {
  try {
    logger.info("Starting URL check request");

    const user = await requireUser();

    // Validate input
    const validatedData = checkSchema.parse({ urlId });
    logger.info("Checking URL", {
      urlId: validatedData.urlId,
      userId: user.id,
    });

    // Get URL from database (ensure it belongs to the user)
    const urlRecord = await db
      .select()
      .from(urls)
      .where(and(eq(urls.id, validatedData.urlId), eq(urls.userId, user.id)))
      .limit(1);

    if (!urlRecord.length) {
      throw createNotFoundError("URL");
    }

    const url = urlRecord[0];
    logger.debug("Found URL record", { url: url.url, label: url.label });

    // Fetch current page content with dynamic content handling
    let html: string;
    try {
      // Use longer wait time for pricing pages (3 seconds)
      const isPricingPage =
        url.url.toLowerCase().includes("pricing") ||
        url.url.toLowerCase().includes("price");
      const waitTime = isPricingPage ? 3000 : 0;

      html = await fetchWithWait(url.url, waitTime);
    } catch (fetchError) {
      logger.error("Failed to fetch URL", {
        url: url.url,
        error:
          fetchError instanceof Error ? fetchError.message : "Unknown error",
      });
      throw createExternalApiError("URL fetch", {
        url: url.url,
        originalError:
          fetchError instanceof Error ? fetchError.message : "Unknown error",
      });
    }
    const newContent = extractReadableText(html);

    if (!newContent.trim()) {
      logger.warn("Extracted content is empty", { url: url.url });
      throw createValidationError(
        "content",
        "Unable to extract readable content from the URL",
      );
    }

    logger.debug("Extracted content from URL", {
      contentLength: newContent.length,
    });

    // Get last check for comparison
    const lastCheck = await db
      .select()
      .from(checkHistory)
      .where(eq(checkHistory.urlId, validatedData.urlId))
      .orderBy(desc(checkHistory.checkedAt))
      .limit(1);

    let diff = "";
    let summary = "";
    let hasChanges: "yes" | "no" = "no";

    if (lastCheck.length > 0) {
      const oldContent = lastCheck[0].content;

      // Check if we're dealing with JSON content
      const isJsonContent =
        (oldContent.trim().startsWith("{") &&
          oldContent.trim().endsWith("}")) ||
        (newContent.trim().startsWith("{") && newContent.trim().endsWith("}"));

      if (isJsonContent) {
        diff = generateJsonDiff(oldContent, newContent);
      } else {
        diff = generateDiff(oldContent, newContent);
      }

      hasChanges = diff.trim() ? "yes" : "no";

      logger.info("Changes detected", {
        urlId: validatedData.urlId,
        hasChanges,
        diffLength: diff.length,
        isJsonContent,
      });

      if (hasChanges === "yes") {
        summary = await generateSummary(diff);
      } else {
        summary = "No changes detected.";
      }
    } else {
      summary = "Initial check - baseline established.";
      logger.info("Initial check for URL", {
        urlId: validatedData.urlId,
      });
    }

    // Store new check record
    await db.insert(checkHistory).values({
      urlId: validatedData.urlId,
      content: newContent,
      diff: diff || null,
      summary,
      hasChanges,
    });

    // Update URL timestamp
    await db
      .update(urls)
      .set({ updatedAt: new Date() })
      .where(eq(urls.id, validatedData.urlId));

    // Revalidate the monitor page to show updated data
    revalidatePath("/monitor");

    logger.info("URL check completed successfully", {
      urlId: validatedData.urlId,
      hasChanges,
    });

    return {
      success: true,
      data: {
        hasChanges,
        summary,
        diff: diff || null,
      },
      message: `Check completed. ${hasChanges === "yes" ? "Changes detected." : "No changes detected."}`,
    };
  } catch (error) {
    logger.error(
      "Failed to check URL",
      {
        error: error instanceof Error ? error.message : "Unknown error",
        urlId,
      },
      error instanceof Error ? error : new Error("Failed to check URL"),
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

    return { success: false, error: "Failed to check URL" };
  }
}

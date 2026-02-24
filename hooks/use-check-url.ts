"use client";

import { mutate } from "swr";

import { checkUrl } from "@/actions/check";

export async function checkUrlAction(urlId: number) {
  try {
    const result = await checkUrl(urlId);

    if (!result.success) {
      throw new Error(result.error || "Failed to check URL");
    }

    // Revalidate both URLs and the specific URL history
    mutate("urls");
    mutate(`url-history-${urlId}`);

    return { success: true, data: result.data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to check URL",
    };
  }
}

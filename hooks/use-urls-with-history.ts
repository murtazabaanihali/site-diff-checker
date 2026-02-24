"use client";

import useSWR from "swr";
import { getUrls, getUrlHistory } from "@/actions/urls";
import { Url, CheckHistory } from "@/db";

const fetcher = async () => {
  const urlsResult = await getUrls();
  if (!urlsResult.success)
    throw new Error(urlsResult.error || "Failed to fetch URLs");

  const urls = urlsResult.data || [];

  // Fetch history for each URL
  const urlsWithHistory = await Promise.all(
    urls.map(async (url) => {
      const historyResult = await getUrlHistory(url.id);
      return {
        ...url,
        history: historyResult.success ? historyResult.data || [] : [],
      };
    }),
  );

  return urlsWithHistory;
};

export function useUrlsWithHistory() {
  const {
    data: urlsWithHistory = [],
    error,
    isLoading,
    mutate,
  } = useSWR<(Url & { history: CheckHistory[] })[]>(
    "urls-with-history",
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      refreshInterval: 30000, // Refresh every 30 seconds
    },
  );

  const refreshUrlsWithHistory = () => {
    mutate();
  };

  return {
    urlsWithHistory,
    isLoading,
    error,
    refreshUrlsWithHistory,
  };
}

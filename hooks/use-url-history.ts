"use client";

import useSWR from "swr";
import { getUrlHistory } from "@/actions/urls";
import { CheckHistory } from "@/db";

const fetcher = (urlId: number) =>
  getUrlHistory(urlId).then((res) => {
    if (!res.success)
      throw new Error(res.error || "Failed to fetch URL history");
    return res.data || [];
  });

export function useUrlHistory(urlId: number | null) {
  const {
    data: history = [],
    error,
    isLoading,
    mutate,
  } = useSWR<CheckHistory[]>(
    urlId ? `url-history-${urlId}` : null,
    () => (urlId ? fetcher(urlId) : Promise.resolve([])),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      refreshInterval: 15000, // Refresh every 15 seconds for history
    },
  );

  const refreshHistory = () => {
    if (urlId) {
      mutate();
    }
  };

  return {
    history,
    isLoading,
    error,
    refreshHistory,
  };
}

"use client";

import useSWR, { mutate as globalMutate } from "swr";

import { getUrls, addUrl, deleteUrl } from "@/actions/urls";
import { Url } from "@/db";

const fetcher = () =>
  getUrls().then((res) => {
    if (!res.success) throw new Error(res.error || "Failed to fetch URLs");
    return res.data || [];
  });

export function useUrls() {
  const {
    data: urls = [],
    error,
    isLoading,
    mutate,
  } = useSWR<Url[]>("urls", fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    refreshInterval: 30000, // Refresh every 30 seconds
  });

  const addNewUrl = async (url: string, label: string, tag: string) => {
    const formData = new FormData();
    formData.append("url", url);
    formData.append("label", label);
    formData.append("tag", tag);

    try {
      const result = await addUrl(formData);
      if (!result.success) throw new Error(result.error || "Failed to add URL");

      // Revalidate the URLs cache
      mutate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to add URL",
      };
    }
  };

  const removeUrl = async (id: number) => {
    try {
      const result = await deleteUrl(id);
      if (!result.success)
        throw new Error(result.error || "Failed to delete URL");

      // Revalidate the URLs cache
      mutate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to delete URL",
      };
    }
  };

  return {
    urls,
    isLoading,
    error,
    addNewUrl,
    removeUrl,
    refreshUrls: () => globalMutate("urls"),
  };
}

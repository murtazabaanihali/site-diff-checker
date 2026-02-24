"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Url, CheckHistory } from "@/db";
import { AddUrlDialog } from "@/components/add-url-dialog";
import { EmptyState } from "@/components/empty-state";
import { UrlCard } from "@/components/url-card";
import { DiffDialog } from "@/components/diff-dialog";
import { MonitorPageSkeleton } from "@/components/monitor-page-skeleton";
import { addUrl, deleteUrl } from "@/actions/urls";
import { checkUrl } from "@/actions/check";
import { initUser } from "@/actions/auth";

interface UrlWithHistory extends Url {
  history: CheckHistory[];
  isChecking?: boolean;
}

export default function MonitorPage() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState<UrlWithHistory | null>(null);
  const [showDiffDialog, setShowDiffDialog] = useState(false);
  const [isAddingUrl, setIsAddingUrl] = useState(false);
  const [checkingUrls, setCheckingUrls] = useState<Set<number>>(new Set());

  const [urls, setUrls] = useState<UrlWithHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refreshUrlsWithHistory = async () => {
    try {
      const { getUrls, getUrlHistory } = await import("@/actions/urls");
      const urlsResult = await getUrls();
      if (!urlsResult.success) {
        throw new Error(urlsResult.error || "Failed to fetch URLs");
      }

      const urlList = urlsResult.data || [];

      // Fetch history for each URL
      const urlsWithHistory = await Promise.all(
        urlList.map(async (url) => {
          const historyResult = await getUrlHistory(url.id);
          return {
            ...url,
            history: historyResult.success ? historyResult.data || [] : [],
          };
        }),
      );

      setUrls(urlsWithHistory);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch URLs"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initialize user session and fetch URLs
    const initialize = async () => {
      try {
        const result = await initUser();
        if (!result.success) {
          console.error("Failed to initialize user:", result.error);
        }
      } catch (error) {
        console.error("Failed to initialize user:", error);
      }

      await refreshUrlsWithHistory();
    };

    initialize();
  }, []);

  const handleAddUrl = async (url: string, label: string, tag: string) => {
    setIsAddingUrl(true);
    try {
      const formData = new FormData();
      formData.append("url", url);
      formData.append("label", label);
      formData.append("tag", tag);

      const result = await addUrl(formData);

      if (!result.success) {
        alert(result.error || "Failed to add URL");
      } else {
        setShowAddDialog(false);
        await refreshUrlsWithHistory();
      }
    } catch {
      alert("Failed to add URL");
    }
    setIsAddingUrl(false);
  };

  const handleDeleteUrl = async (id: number) => {
    if (confirm("Are you sure you want to delete this URL?")) {
      try {
        const result = await deleteUrl(id);

        if (!result.success) {
          alert(result.error || "Failed to delete URL");
        } else {
          await refreshUrlsWithHistory();
        }
      } catch {
        alert("Failed to delete URL");
      }
    }
  };

  const handleCheckUrl = async (urlId: number) => {
    setCheckingUrls((prev) => new Set(prev).add(urlId));

    try {
      const result = await checkUrl(urlId);

      if (!result.success) {
        alert(result.error || "Failed to check URL");
      } else {
        await refreshUrlsWithHistory();
      }
    } catch {
      alert("Failed to check URL");
    }

    setCheckingUrls((prev) => {
      const newSet = new Set(prev);
      newSet.delete(urlId);
      return newSet;
    });
  };

  // Add checking state to URLs
  const urlsWithCheckingState = urls.map((url) => ({
    ...url,
    isChecking: checkingUrls.has(url.id),
  }));

  const handleViewDiff = (url: UrlWithHistory) => {
    setSelectedUrl(url);
    setShowDiffDialog(true);
  };

  if (isLoading) {
    return <MonitorPageSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8">
          <p className="text-red-600">Error loading URLs: {error.message}</p>
          <Button onClick={refreshUrlsWithHistory} className="mt-4">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">URL Monitor</h1>
            <p className="text-muted-foreground">
              Manage and monitor your URLs for changes
            </p>
          </div>
          <Button className="space-x-2" onClick={() => setShowAddDialog(true)}>
            <Plus className="h-4 w-4" />
            <span>Add URL</span>
          </Button>
        </div>

        {urlsWithCheckingState.length === 0 ? (
          <EmptyState onAddUrl={() => setShowAddDialog(true)} />
        ) : (
          <div className="grid gap-4">
            {urlsWithCheckingState.map((url) => (
              <UrlCard
                key={url.id}
                url={url}
                onCheckUrl={handleCheckUrl}
                onDeleteUrl={handleDeleteUrl}
                onViewDiff={handleViewDiff}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add URL Dialog */}
      <AddUrlDialog
        isOpen={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAddUrl={handleAddUrl}
        isLoading={isAddingUrl}
      />

      {/* Diff View Dialog */}
      <DiffDialog
        isOpen={showDiffDialog}
        onOpenChange={setShowDiffDialog}
        selectedUrl={selectedUrl}
      />
    </div>
  );
}

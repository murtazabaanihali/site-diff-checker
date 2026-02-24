"use client";

import { useState } from "react";
import {
  RefreshCw,
  ExternalLink,
  Trash2,
  Eye,
  History,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Url, CheckHistory } from "@/db";

interface UrlCardProps {
  url: Url & { history: CheckHistory[]; isChecking?: boolean };
  onCheckUrl: (id: number) => void;
  onDeleteUrl: (id: number) => void;
  onViewDiff: (url: Url & { history: CheckHistory[] }) => void;
}

export function UrlCard({
  url,
  onCheckUrl,
  onDeleteUrl,
  onViewDiff,
}: UrlCardProps) {
  const [showAllChecks, setShowAllChecks] = useState(false);

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString();
  };

  const MAX_VISIBLE_CHECKS = 2;
  const shouldShowMoreButton = url.history.length > MAX_VISIBLE_CHECKS;
  const visibleChecks = showAllChecks
    ? url.history
    : url.history.slice(0, MAX_VISIBLE_CHECKS);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-lg">{url.label || url.url}</CardTitle>
              {url.tag && <Badge variant="secondary">{url.tag}</Badge>}
            </div>
            <CardDescription className="flex items-center space-x-2">
              <a
                href={url.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1 hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                <span className="text-xs">{url.url}</span>
              </a>
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              onClick={() => onCheckUrl(url.id)}
              disabled={url.isChecking}
            >
              {url.isChecking ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              <span className="ml-2">
                {url.isChecking ? "Checking..." : "Check Now"}
              </span>
            </Button>
            {url.history.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onViewDiff(url)}
              >
                <Eye className="h-4 w-4" />
                <span className="ml-2">View Diff</span>
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDeleteUrl(url.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {url.history.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <History className="h-4 w-4" />
              <span>Recent Checks ({url.history.length})</span>
            </div>
            <div>
              <div className="space-y-2">
                {visibleChecks.map((check) => (
                  <div
                    key={check.id}
                    className="flex items-start justify-between p-2 rounded-lg bg-muted/50"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center space-x-2">
                        {check.hasChanges === "yes" ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-gray-400" />
                        )}
                        <span className="text-sm font-medium">
                          {check.hasChanges === "yes"
                            ? "Changes detected"
                            : "No changes"}
                        </span>
                      </div>
                      {check.summary && (
                        <p className="text-xs text-muted-foreground ml-6">
                          {check.summary}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(check.checkedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {shouldShowMoreButton && (
              <div className="pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllChecks(!showAllChecks)}
                  className="w-full text-xs"
                >
                  {showAllChecks ? (
                    <>
                      <ChevronUp className="h-3 w-3 mr-1" />
                      Show Less ({url.history.length - MAX_VISIBLE_CHECKS}{" "}
                      checks hidden)
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3 mr-1" />
                      Show More ({url.history.length - MAX_VISIBLE_CHECKS} more
                      checks)
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            <p className="text-sm">No checks yet</p>
            <p className="text-xs">
              Click &quot;Check Now&quot; to start monitoring
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

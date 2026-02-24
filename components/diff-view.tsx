"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckHistory } from "@/db";

interface DiffViewProps {
  checkHistory: CheckHistory[];
}

export function DiffView({ checkHistory }: DiffViewProps) {
  const [expandedDiffs, setExpandedDiffs] = useState<Record<number, boolean>>(
    {},
  );

  if (!checkHistory.length) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No diff history available</p>
      </div>
    );
  }

  const toggleDiffExpansion = (checkId: number) => {
    setExpandedDiffs((prev) => ({
      ...prev,
      [checkId]: !prev[checkId],
    }));
  };

  const formatDiffLine = (line: string, index: number) => {
    const lineNumber = index + 1;

    if (line.startsWith("+")) {
      return (
        <div className="group relative">
          <div className="flex items-start bg-green-50 dark:bg-green-950/20 border-l-4 border-green-500 px-4 py-2">
            <span className="text-green-600 dark:text-green-400 font-mono text-sm mr-4 select-none">
              {lineNumber}
            </span>
            <span className="text-green-700 dark:text-green-300 font-mono text-sm mr-2">
              +
            </span>
            <span className="text-green-800 dark:text-green-200 font-mono text-sm flex-1">
              {line.slice(1)}
            </span>
          </div>
        </div>
      );
    }

    if (line.startsWith("-")) {
      return (
        <div className="group relative">
          <div className="flex items-start bg-red-50 dark:bg-red-950/20 border-l-4 border-red-500 px-4 py-2">
            <span className="text-red-600 dark:text-red-400 font-mono text-sm mr-4 select-none">
              {lineNumber}
            </span>
            <span className="text-red-700 dark:text-red-300 font-mono text-sm mr-2">
              -
            </span>
            <span className="text-red-800 dark:text-red-200 font-mono text-sm flex-1 line-through">
              {line.slice(1)}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="group relative">
        <div className="flex items-start hover:bg-gray-50 dark:hover:bg-gray-800/50 px-4 py-2 transition-colors">
          <span className="text-gray-400 dark:text-gray-600 font-mono text-sm mr-4 select-none">
            {lineNumber}
          </span>
          <span className="text-gray-500 dark:text-gray-400 font-mono text-sm mr-2">
            {" "}
          </span>
          <span className="text-gray-700 dark:text-gray-300 font-mono text-sm flex-1">
            {line.slice(1)}
          </span>
        </div>
      </div>
    );
  };

  const getDiffStats = (diff: string) => {
    if (!diff || !diff.trim()) {
      return { additions: 0, deletions: 0 };
    }

    const lines = diff.split("\n");
    const additions = lines.filter(
      (line) => line.startsWith("+") && line.trim().length > 1,
    ).length;
    const deletions = lines.filter(
      (line) => line.startsWith("-") && line.trim().length > 1,
    ).length;
    return { additions, deletions };
  };

  return (
    <div className="space-y-4">
      {checkHistory.map((check) => {
        const isExpanded = expandedDiffs[check.id] ?? false;
        const diffLines = check.diff ? check.diff.split("\n") : [];
        const shouldShowMore = diffLines.length > 20;
        const displayLines =
          shouldShowMore && !isExpanded ? diffLines.slice(0, 20) : diffLines;
        const stats = check.diff
          ? getDiffStats(check.diff)
          : { additions: 0, deletions: 0 };

        return (
          <Card key={check.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {check.hasChanges === "yes" ? (
                      <>
                        <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                        Changes Detected
                      </>
                    ) : (
                      <>
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        No Changes
                      </>
                    )}
                  </CardTitle>
                  {check.hasChanges === "yes" && (
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-green-600 dark:text-green-400">
                        +{stats.additions} additions
                      </span>
                      <span className="text-red-600 dark:text-red-400">
                        -{stats.deletions} deletions
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant={
                      check.hasChanges === "yes" ? "default" : "secondary"
                    }
                    className={
                      check.hasChanges === "yes"
                        ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                        : ""
                    }
                  >
                    {check.hasChanges === "yes" ? "Modified" : "Unchanged"}
                  </Badge>
                  <span className="text-sm text-muted-foreground whitespace-nowrap">
                    {new Date(check.checkedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {check.summary && (
                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <h4 className="font-medium mb-2 text-blue-800 dark:text-blue-200 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    AI Summary
                  </h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                    {check.summary}
                  </p>
                </div>
              )}

              {check.diff && check.diff.trim() ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium flex items-center gap-2">
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                      Diff View
                    </h4>
                    {shouldShowMore && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleDiffExpansion(check.id)}
                        className="text-xs"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-3 w-3 mr-1" />
                            Show Less
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3 mr-1" />
                            Show More ({diffLines.length - 20} more lines)
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                  <div className="w-full border rounded-lg bg-white dark:bg-gray-900 overflow-hidden">
                    <div
                      className={`w-full overflow-x-auto ${shouldShowMore && !isExpanded ? "h-96" : "h-96"}`}
                    >
                      <div className="font-mono text-sm w-full">
                        {displayLines.map((line, index) => (
                          <div key={index}>{formatDiffLine(line, index)}</div>
                        ))}
                        {shouldShowMore && !isExpanded && (
                          <div className="text-center py-4 bg-gray-50 dark:bg-gray-800 border-t">
                            <p className="text-sm text-muted-foreground">
                              ... and {diffLines.length - 20} more lines
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                  <p className="text-sm">No diff to display</p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

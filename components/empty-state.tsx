"use client";

import { Plus } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onAddUrl: () => void;
}

export function EmptyState({ onAddUrl }: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <div className="space-y-4">
          <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
            <Plus className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">No URLs added yet</h3>
            <p className="text-muted-foreground">
              Add your first URL to start monitoring
            </p>
          </div>
          <Button onClick={onAddUrl}>Add Your First URL</Button>
        </div>
      </CardContent>
    </Card>
  );
}

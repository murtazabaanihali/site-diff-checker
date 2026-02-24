"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AddUrlDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAddUrl: (url: string, label: string, tag: string) => Promise<void>;
  isLoading?: boolean;
}

export function AddUrlDialog({
  isOpen,
  onOpenChange,
  onAddUrl,
  isLoading = false,
}: AddUrlDialogProps) {
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [tag, setTag] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    await onAddUrl(url, label, tag);

    // Reset form
    setUrl("");
    setLabel("");
    setTag("");
    onOpenChange(false);
  };

  const handleClose = () => {
    if (!isLoading) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New URL</DialogTitle>
          <DialogDescription>
            Add a URL to monitor for changes (max 8 URLs)
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">URL *</label>
            <Input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Label (optional)</label>
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="My Website"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Tag (optional)</label>
            <Input
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="pricing"
              disabled={isLoading}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !url.trim()}>
              {isLoading ? "Adding..." : "Add URL"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

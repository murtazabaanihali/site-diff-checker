"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Url, CheckHistory } from "@/db";
import { DiffView } from "@/components/diff-view";

interface DiffDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUrl: (Url & { history: CheckHistory[] }) | null;
}

export function DiffDialog({
  isOpen,
  onOpenChange,
  selectedUrl,
}: DiffDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl flex flex-col overflow-auto">
        <DialogHeader>
          <DialogTitle>
            Diff History for {selectedUrl?.label || selectedUrl?.url}
          </DialogTitle>
          <DialogDescription>
            View detailed changes and AI summaries for this URL
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[calc(90vh-8rem)] w-full">
          <div className="pr-4 overflow-x-auto">
            {selectedUrl && <DiffView checkHistory={selectedUrl.history} />}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

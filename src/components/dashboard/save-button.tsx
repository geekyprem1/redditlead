"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SaveButton({
  postId,
  initialSaved,
  variant = "icon",
}: {
  postId: string;
  initialSaved: boolean;
  variant?: "icon" | "full";
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    const next = !saved;
    setSaved(next); // optimistic
    try {
      const res = await fetch("/api/saved", {
        method: next ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      if (!res.ok) throw new Error();
      toast.success(next ? "Lead saved" : "Removed from saved");
      router.refresh();
    } catch {
      setSaved(!next); // revert
      toast.error("Could not update saved leads.");
    } finally {
      setLoading(false);
    }
  }

  if (variant === "full") {
    return (
      <Button
        variant={saved ? "secondary" : "outline"}
        onClick={toggle}
        disabled={loading}
      >
        {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
        {saved ? "Saved" : "Save lead"}
      </Button>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={saved ? "Remove saved lead" : "Save lead"}
      className={cn(
        "rounded-md p-1.5 transition-colors hover:bg-muted",
        saved ? "text-primary" : "text-muted-foreground"
      )}
    >
      {saved ? (
        <BookmarkCheck className="h-4 w-4" />
      ) : (
        <Bookmark className="h-4 w-4" />
      )}
    </button>
  );
}

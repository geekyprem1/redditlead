"use client";

import { useState } from "react";
import { Sparkles, Loader2, Copy, Check, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ReplyGenerator({ postId }: { postId: string }) {
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not generate reply.");
        return;
      }
      setReply(data.reply);
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(reply);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-3">
      {!reply ? (
        <Button onClick={generate} disabled={loading} className="w-full sm:w-auto">
          {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {loading ? "Writing a helpful reply…" : "Generate Helpful Reply"}
        </Button>
      ) : (
        <>
          <Textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            className="min-h-[160px] text-sm leading-relaxed"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={copy} variant="default">
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied" : "Copy reply"}
            </Button>
            <Button onClick={generate} variant="outline" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" /> : <RefreshCw />}
              Regenerate
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Tip: edit it to add your own voice before posting. Reddit rewards genuine,
            non-promotional replies.
          </p>
        </>
      )}
    </div>
  );
}

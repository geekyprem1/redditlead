"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SUGGESTIONS = [
  "social media scheduler",
  "email marketing",
  "seo tool",
  "lead generation",
];

export function SearchBox() {
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function runSearch(value: string) {
    const k = value.trim();
    if (k.length < 2) {
      toast.error("Enter at least 2 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: k }),
      });
      const data = await res.json();
      if (data.pending) {
        toast.info(data.message ?? "Reddit API connection pending.");
        return;
      }
      if (!res.ok) {
        toast.error(data.error ?? "Search failed.");
        return;
      }
      if (data.count === 0) {
        toast.info("No Reddit posts found for that keyword. Try another.");
      } else {
        toast.success(`Found and analyzed ${data.analyzed ?? data.count} posts.`);
      }
      router.push(`/dashboard?search=${data.searchId}`);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="search" className="scroll-mt-24">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(keyword);
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Enter a keyword — e.g. “email marketing”"
            className="h-12 pl-10 text-base"
            disabled={loading}
            maxLength={80}
          />
        </div>
        <Button type="submit" size="lg" className="h-12 sm:w-44" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="animate-spin" /> Analyzing…
            </>
          ) : (
            <>
              <Sparkles /> Find Leads
            </>
          )}
        </Button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Try:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setKeyword(s);
              runSearch(s);
            }}
            disabled={loading}
            className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
      {loading && (
        <p className="mt-3 text-xs text-muted-foreground">
          Searching Reddit and scoring each post with Gemini — this can take 20–40s.
        </p>
      )}
    </div>
  );
}

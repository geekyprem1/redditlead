import { cn } from "@/lib/utils";

const ROWS = [
  { title: "Best affordable email tool for a small SaaS?", sub: "SaaS", intent: "High", score: 94 },
  { title: "Tired of Buffer's pricing — alternatives?", sub: "marketing", intent: "High", score: 89 },
  { title: "How do you all schedule posts across platforms?", sub: "socialmedia", intent: "Medium", score: 71 },
  { title: "Is SEO even worth it for indie hackers?", sub: "Entrepreneur", intent: "Medium", score: 63 },
  { title: "Looking for a lead-gen workflow that isn't spammy", sub: "sales", intent: "High", score: 88 },
];

function scoreTone(score: number) {
  if (score >= 80) return "bg-emerald-100 text-emerald-700";
  if (score >= 60) return "bg-amber-100 text-amber-700";
  return "bg-neutral-100 text-neutral-600";
}

export function DashboardPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-primary/5 ring-1 ring-black/5">
      {/* fake window chrome */}
      <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-400/70" />
        <span className="h-3 w-3 rounded-full bg-amber-400/70" />
        <span className="h-3 w-3 rounded-full bg-emerald-400/70" />
        <div className="ml-3 hidden rounded-md bg-background px-3 py-1 text-xs text-muted-foreground sm:block">
          app.reddilead.com/dashboard
        </div>
      </div>

      <div className="p-5">
        {/* metrics */}
        <div className="grid grid-cols-3 gap-3">
          {[
            ["Total Posts", "20"],
            ["High Intent", "8"],
            ["Avg Score", "78"],
          ].map(([label, value], i) => (
            <div key={label} className="rounded-xl border bg-background p-3">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className={cn("mt-1 text-2xl font-semibold", i === 1 && "text-primary")}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* table */}
        <div className="mt-4 overflow-hidden rounded-xl border">
          <div className="grid grid-cols-[1fr_auto_auto] gap-3 border-b bg-muted/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span>Title</span>
            <span>Intent</span>
            <span>Score</span>
          </div>
          {ROWS.map((r) => (
            <div
              key={r.title}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b px-4 py-2.5 text-sm last:border-0"
            >
              <div className="min-w-0">
                <div className="truncate font-medium">{r.title}</div>
                <div className="text-xs text-muted-foreground">r/{r.sub}</div>
              </div>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  r.intent === "High"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                )}
              >
                {r.intent}
              </span>
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold",
                  scoreTone(r.score)
                )}
              >
                {r.score}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

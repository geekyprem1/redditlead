import Link from "next/link";
import { Target, Flame, Gauge, Clock } from "lucide-react";
import {
  getAllLeads,
  getLeadsForSearch,
  getRecentSearches,
} from "@/lib/queries";
import { isRedditConfigured } from "@/lib/reddit";
import { isHighIntent } from "@/lib/leads";
import { SearchBox } from "@/components/dashboard/search-box";
import { LeadsTable } from "@/components/dashboard/leads-table";
import { MetricCard } from "@/components/dashboard/metric-card";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const { search } = await searchParams;

  const [leads, recent] = await Promise.all([
    search ? getLeadsForSearch(search) : getAllLeads(),
    getRecentSearches(),
  ]);

  const scored = leads.filter((l) => l.analysis);
  const totalPosts = leads.length;
  const highIntent = scored.filter((l) =>
    isHighIntent(l.analysis!.opportunity_score, l.analysis!.buying_intent)
  ).length;
  const avgScore =
    scored.length > 0
      ? Math.round(
          scored.reduce((sum, l) => sum + (l.analysis?.opportunity_score ?? 0), 0) /
            scored.length
        )
      : 0;

  const activeKeyword = search
    ? recent.find((r) => r.id === search)?.keyword
    : undefined;
  const redditReady = isRedditConfigured();

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Opportunity Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search Reddit for buying signals, scored and ranked by AI.
        </p>
      </div>

      {/* Reddit API connection notice */}
      {!redditReady && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-sm">
            <p className="font-medium text-amber-800">Reddit API connection pending</p>
            <p className="mt-0.5 text-amber-700">
              Live lead search activates once your Reddit Data API access is approved and
              your <code className="rounded bg-amber-100 px-1">REDDIT_CLIENT_ID</code> /
              <code className="rounded bg-amber-100 px-1"> REDDIT_CLIENT_SECRET</code> are
              added to <code className="rounded bg-amber-100 px-1">.env.local</code>. The
              AI scoring &amp; the rest of your workspace are ready to go.
            </p>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <SearchBox />
      </div>

      {/* Recent searches */}
      {recent.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Recent:</span>
          <Link
            href="/dashboard"
            className={`rounded-full px-3 py-1 text-xs transition-colors ${
              !search
                ? "bg-primary text-primary-foreground"
                : "border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            All leads
          </Link>
          {recent.map((r) => (
            <Link
              key={r.id}
              href={`/dashboard?search=${r.id}`}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                search === r.id
                  ? "bg-primary text-primary-foreground"
                  : "border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.keyword}
            </Link>
          ))}
        </div>
      )}

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Total Posts Found"
          value={totalPosts}
          icon={Target}
          hint={activeKeyword ? `for “${activeKeyword}”` : "across all searches"}
        />
        <MetricCard
          label="High Intent Leads"
          value={highIntent}
          icon={Flame}
          accent
          hint="score ≥ 70 or high buying intent"
        />
        <MetricCard
          label="Avg Opportunity Score"
          value={avgScore}
          icon={Gauge}
          hint={`${scored.length} posts analyzed`}
        />
      </div>

      {/* Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {activeKeyword ? `Results for “${activeKeyword}”` : "All Leads"}
          </h2>
          <span className="text-sm text-muted-foreground">
            Sorted by opportunity score
          </span>
        </div>
        <LeadsTable leads={leads} />
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpDown, MessageSquare } from "lucide-react";
import type { Lead } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SaveButton } from "@/components/dashboard/save-button";
import { scoreColor, intentVariant, titleCase } from "@/lib/leads";
import { cn, formatDate, truncate } from "@/lib/utils";

export function ScorePill({ score }: { score: number | undefined }) {
  if (score === undefined || score === null) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ring-1 ring-inset",
        scoreColor(score)
      )}
    >
      {score}
    </span>
  );
}

export function LeadsTable({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
        <MessageSquare className="h-8 w-8 text-muted-foreground/50" />
        <p className="mt-3 font-medium">No leads yet</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Run a keyword search above to surface high-intent Reddit posts and score
          them with AI.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="min-w-[280px]">Title</TableHead>
            <TableHead>Subreddit</TableHead>
            <TableHead className="min-w-[200px]">Pain Point</TableHead>
            <TableHead>Buying Intent</TableHead>
            <TableHead>
              <span className="inline-flex items-center gap-1">
                Score <ArrowUpDown className="h-3 w-3" />
              </span>
            </TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => {
            const a = lead.analysis;
            return (
              <TableRow key={lead.id} className="group">
                <TableCell className="font-medium">
                  <Link
                    href={`/leads/${lead.id}`}
                    className="line-clamp-2 transition-colors group-hover:text-primary"
                  >
                    {lead.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    r/{lead.subreddit}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {a?.pain_point ? truncate(a.pain_point, 80) : "—"}
                </TableCell>
                <TableCell>
                  {a ? (
                    <Badge variant={intentVariant(a.buying_intent as any)}>
                      {titleCase(a.buying_intent)}
                    </Badge>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  <ScorePill score={a?.opportunity_score} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(lead.created_utc)}
                </TableCell>
                <TableCell>
                  <SaveButton postId={lead.id} initialSaved={!!lead.saved} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

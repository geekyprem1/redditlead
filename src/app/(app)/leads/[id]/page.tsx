import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  MessageSquare,
  ArrowBigUp,
  Sparkles,
} from "lucide-react";
import { getLead } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SaveButton } from "@/components/dashboard/save-button";
import { ReplyGenerator } from "@/components/dashboard/reply-generator";
import { ScorePill } from "@/components/dashboard/leads-table";
import { intentVariant, urgencyVariant, titleCase } from "@/lib/leads";
import { compactNumber, formatDate } from "@/lib/utils";
import type { RedditComment } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) notFound();

  const a = lead.analysis;
  const comments = (lead.comments as RedditComment[]) ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className="space-y-6">
          {/* Original post */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">r/{lead.subreddit}</Badge>
                <span>u/{lead.author}</span>
                <span>·</span>
                <span>{formatDate(lead.created_utc)}</span>
              </div>
              <CardTitle className="mt-2 text-xl leading-snug">{lead.title}</CardTitle>
              <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <ArrowBigUp className="h-4 w-4" /> {compactNumber(lead.score)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" /> {compactNumber(lead.num_comments)}
                </span>
                <a
                  href={lead.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  View on Reddit <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </CardHeader>
            {lead.body && (
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {lead.body}
                </p>
              </CardContent>
            )}
          </Card>

          {/* Top comments */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Top Comments{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  ({comments.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {comments.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No comments were captured for this post.
                </p>
              )}
              {comments.map((c, i) => (
                <div key={i}>
                  {i > 0 && <Separator className="mb-4" />}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">u/{c.author}</span>
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowBigUp className="h-3.5 w-3.5" />
                      {compactNumber(c.score)}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                    {c.body}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* AI reply generator */}
          <Card className="border-primary/30 bg-accent/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" /> AI Reply Generator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ReplyGenerator postId={lead.id} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: AI analysis */}
        <div className="space-y-6">
          <Card className="lg:sticky lg:top-24">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">AI Analysis</CardTitle>
              <SaveButton postId={lead.id} initialSaved={!!lead.saved} variant="full" />
            </CardHeader>
            <CardContent className="space-y-5">
              {a ? (
                <>
                  <div className="flex items-center gap-3">
                    <ScorePill score={a.opportunity_score} />
                    <div>
                      <div className="text-sm font-medium">Opportunity Score</div>
                      <div className="text-xs text-muted-foreground">out of 100</div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Pain Point
                    </div>
                    <p className="mt-1 text-sm">{a.pain_point || "—"}</p>
                  </div>

                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Summary
                    </div>
                    <p className="mt-1 text-sm text-foreground/90">{a.summary || "—"}</p>
                  </div>

                  <Separator />

                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">Buying Intent</dt>
                      <dd className="mt-1">
                        <Badge variant={intentVariant(a.buying_intent as any)}>
                          {titleCase(a.buying_intent)}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Urgency</dt>
                      <dd className="mt-1">
                        <Badge variant={urgencyVariant(a.urgency as any)}>
                          {titleCase(a.urgency)}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">User Intent</dt>
                      <dd className="mt-1 text-sm font-medium">{titleCase(a.intent)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Category</dt>
                      <dd className="mt-1 text-sm font-medium">{titleCase(a.category)}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  This post hasn&apos;t been analyzed yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

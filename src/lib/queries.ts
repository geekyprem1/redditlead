import { createClient } from "@/lib/supabase/server";
import type { Lead } from "@/lib/types";

interface RawJoinedPost {
  id: string;
  search_id: string;
  reddit_id: string;
  title: string;
  body: string;
  subreddit: string;
  author: string;
  score: number;
  num_comments: number;
  url: string;
  permalink: string;
  comments: any;
  created_utc: string | null;
  created_at: string;
  ai_analysis: any;
}

function toLead(row: RawJoinedPost, savedIds: Set<string>): Lead {
  const analysis = Array.isArray(row.ai_analysis)
    ? row.ai_analysis[0] ?? null
    : row.ai_analysis ?? null;
  return {
    id: row.id,
    search_id: row.search_id,
    reddit_id: row.reddit_id,
    title: row.title,
    body: row.body ?? "",
    subreddit: row.subreddit,
    author: row.author,
    score: row.score,
    num_comments: row.num_comments,
    url: row.url,
    permalink: row.permalink,
    comments: (row.comments as any) ?? [],
    created_utc: row.created_utc ?? row.created_at,
    created_at: row.created_at,
    analysis,
    saved: savedIds.has(row.id),
  };
}

const POST_SELECT =
  "*, ai_analysis(*)";

/** All of the current user's saved reddit_post ids. */
async function getSavedIds(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<Set<string>> {
  const { data } = await supabase
    .from("saved_leads")
    .select("reddit_post_id")
    .eq("user_id", userId);
  return new Set((data ?? []).map((r) => r.reddit_post_id));
}

/** Leads for a specific search, sorted by opportunity score desc. */
export async function getLeadsForSearch(searchId: string): Promise<Lead[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const [{ data: posts }, savedIds] = await Promise.all([
    supabase.from("reddit_posts").select(POST_SELECT).eq("search_id", searchId),
    getSavedIds(supabase, user.id),
  ]);

  return (posts ?? [])
    .map((p) => toLead(p as RawJoinedPost, savedIds))
    .sort(
      (a, b) =>
        (b.analysis?.opportunity_score ?? -1) - (a.analysis?.opportunity_score ?? -1)
    );
}

/** Every lead the user has ever surfaced, newest searches first then by score. */
export async function getAllLeads(): Promise<Lead[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  // Get the user's searches first (RLS already scopes, but we need ids).
  const { data: searches } = await supabase
    .from("searches")
    .select("id")
    .eq("user_id", user.id);

  const searchIds = (searches ?? []).map((s) => s.id);
  if (searchIds.length === 0) return [];

  const [{ data: posts }, savedIds] = await Promise.all([
    supabase.from("reddit_posts").select(POST_SELECT).in("search_id", searchIds),
    getSavedIds(supabase, user.id),
  ]);

  return (posts ?? [])
    .map((p) => toLead(p as RawJoinedPost, savedIds))
    .sort(
      (a, b) =>
        (b.analysis?.opportunity_score ?? -1) - (a.analysis?.opportunity_score ?? -1)
    );
}

/** A single lead by reddit_post id (RLS-scoped). */
export async function getLead(postId: string): Promise<Lead | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: post }, savedIds] = await Promise.all([
    supabase.from("reddit_posts").select(POST_SELECT).eq("id", postId).single(),
    getSavedIds(supabase, user.id),
  ]);

  if (!post) return null;
  return toLead(post as RawJoinedPost, savedIds);
}

/** Leads the user has saved. */
export async function getSavedLeads(): Promise<Lead[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: saved } = await supabase
    .from("saved_leads")
    .select("reddit_post_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const ids = (saved ?? []).map((s) => s.reddit_post_id);
  if (ids.length === 0) return [];

  const { data: posts } = await supabase
    .from("reddit_posts")
    .select(POST_SELECT)
    .in("id", ids);

  const savedIds = new Set(ids);
  return (posts ?? [])
    .map((p) => toLead(p as RawJoinedPost, savedIds))
    .sort(
      (a, b) =>
        (b.analysis?.opportunity_score ?? -1) - (a.analysis?.opportunity_score ?? -1)
    );
}

export interface RecentSearch {
  id: string;
  keyword: string;
  created_at: string;
}

export async function getRecentSearches(limit = 8): Promise<RecentSearch[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("searches")
    .select("id, keyword, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}

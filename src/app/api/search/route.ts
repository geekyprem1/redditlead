import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { searchReddit, isRedditConfigured } from "@/lib/reddit";
import { analyzePost } from "@/lib/gemini";
import type { Json } from "@/lib/database.types";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let keyword = "";
  try {
    const body = await req.json();
    keyword = String(body?.keyword ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (keyword.length < 2 || keyword.length > 80) {
    return NextResponse.json(
      { error: "Keyword must be between 2 and 80 characters." },
      { status: 400 }
    );
  }

  // Reddit now gates its Data API — without approved credentials we can't fetch.
  if (!isRedditConfigured()) {
    return NextResponse.json({
      pending: true,
      message:
        "Reddit API connection pending. Add your Reddit API keys to start pulling live leads.",
    });
  }

  // 1) Record the search.
  const { data: search, error: searchErr } = await supabase
    .from("searches")
    .insert({ user_id: user.id, keyword })
    .select()
    .single();

  if (searchErr || !search) {
    return NextResponse.json({ error: "Could not create search." }, { status: 500 });
  }

  // 2) Fetch Reddit posts.
  let rawPosts;
  try {
    rawPosts = await searchReddit(keyword, 20);
  } catch (e) {
    console.error("[search] Reddit fetch failed:", e);
    const msg =
      e instanceof Error && e.message.includes("403")
        ? "Reddit blocked the request. Add Reddit API credentials in .env.local."
        : "Reddit search failed. Please try again.";
    return NextResponse.json({ error: msg, searchId: search.id }, { status: 502 });
  }

  if (rawPosts.length === 0) {
    return NextResponse.json({ searchId: search.id, count: 0 });
  }

  // 3) Persist posts.
  const { data: insertedPosts, error: postsErr } = await supabase
    .from("reddit_posts")
    .insert(
      rawPosts.map((p) => ({
        search_id: search.id,
        reddit_id: p.reddit_id,
        title: p.title,
        body: p.body,
        subreddit: p.subreddit,
        author: p.author,
        score: p.score,
        num_comments: p.num_comments,
        url: p.url,
        permalink: p.permalink,
        comments: p.comments as unknown as Json,
        created_utc: p.created_utc,
      }))
    )
    .select();

  if (postsErr || !insertedPosts) {
    return NextResponse.json(
      { error: "Could not store Reddit posts.", searchId: search.id },
      { status: 500 }
    );
  }

  // 4) Analyze each post with Gemini (in parallel, fault-tolerant) and store.
  const analyses = await Promise.allSettled(
    insertedPosts.map(async (post) => {
      const result = await analyzePost(keyword, {
        title: post.title,
        body: post.body ?? "",
        subreddit: post.subreddit,
        comments: (post.comments as any) ?? [],
      });
      return { reddit_post_id: post.id, ...result };
    })
  );

  const analysisRows = analyses
    .filter((r): r is PromiseFulfilledResult<any> => r.status === "fulfilled")
    .map((r) => r.value);

  if (analysisRows.length > 0) {
    await supabase.from("ai_analysis").insert(analysisRows);
  }

  return NextResponse.json({
    searchId: search.id,
    count: insertedPosts.length,
    analyzed: analysisRows.length,
  });
}

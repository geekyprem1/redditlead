import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateReply } from "@/lib/gemini";

export const maxDuration = 30;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let postId = "";
  try {
    const body = await req.json();
    postId = String(body?.postId ?? "");
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // Load the post (RLS ensures the user owns it) + its analysis + the keyword.
  const { data: post } = await supabase
    .from("reddit_posts")
    .select("id, title, body, subreddit, search_id, ai_analysis(pain_point), searches(keyword)")
    .eq("id", postId)
    .single();

  if (!post) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  try {
    const reply = await generateReply({
      keyword: (post as any).searches?.keyword ?? "",
      title: post.title,
      body: post.body ?? "",
      subreddit: post.subreddit,
      painPoint: (post as any).ai_analysis?.pain_point,
    });
    return NextResponse.json({ reply });
  } catch (e) {
    return NextResponse.json(
      { error: "Could not generate a reply. Check your OPENROUTER_API_KEY." },
      { status: 502 }
    );
  }
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Save a lead. */
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId } = await req.json().catch(() => ({ postId: "" }));
  if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 });

  const { error } = await supabase
    .from("saved_leads")
    .upsert(
      { user_id: user.id, reddit_post_id: postId },
      { onConflict: "user_id,reddit_post_id", ignoreDuplicates: true }
    );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ saved: true });
}

/** Remove a saved lead. */
export async function DELETE(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId } = await req.json().catch(() => ({ postId: "" }));
  if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 });

  const { error } = await supabase
    .from("saved_leads")
    .delete()
    .eq("user_id", user.id)
    .eq("reddit_post_id", postId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ saved: false });
}

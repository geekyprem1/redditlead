import type { RedditComment } from "@/lib/types";

const USER_AGENT =
  process.env.REDDIT_USER_AGENT || "reddilead/1.0 (lead discovery tool)";

export interface RawRedditPost {
  reddit_id: string;
  title: string;
  body: string;
  subreddit: string;
  author: string;
  score: number;
  num_comments: number;
  url: string;
  permalink: string;
  created_utc: string;
  comments: RedditComment[];
}

/** True when Reddit API credentials are configured (required since Reddit's 2024+ API policy). */
export function isRedditConfigured(): boolean {
  return Boolean(process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET);
}

let cachedToken: { token: string; expiresAt: number } | null = null;

/** Fetch an OAuth app token when Reddit API creds are configured. */
async function getAccessToken(): Promise<string | null> {
  const id = process.env.REDDIT_CLIENT_ID;
  const secret = process.env.REDDIT_CLIENT_SECRET;
  if (!id || !secret) return null;

  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.token;
  }

  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return data.access_token;
}

function baseUrl(token: string | null): string {
  return token ? "https://oauth.reddit.com" : "https://www.reddit.com";
}

async function redditFetch(path: string, token: string | null): Promise<any> {
  const res = await fetch(`${baseUrl(token)}${path}`, {
    headers: {
      "User-Agent": USER_AGENT,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Reddit request failed (${res.status}) for ${path}`);
  }
  return res.json();
}

/** Fetch the top few comments for a post. Best-effort — returns [] on failure. */
async function fetchTopComments(
  permalink: string,
  token: string | null,
  limit = 5
): Promise<RedditComment[]> {
  try {
    const json = await redditFetch(
      `${permalink}.json?limit=${limit}&sort=top&depth=1`,
      token
    );
    const listing = Array.isArray(json) ? json[1] : null;
    const children = listing?.data?.children ?? [];
    return children
      .filter((c: any) => c.kind === "t1" && c.data?.body)
      .slice(0, limit)
      .map((c: any) => ({
        author: c.data.author ?? "unknown",
        body: String(c.data.body).slice(0, 1200),
        score: c.data.score ?? 0,
      }));
  } catch {
    return [];
  }
}

/**
 * Search Reddit for a keyword and return normalized posts with top comments.
 * Falls back to the public JSON endpoints when no API credentials are set.
 */
export async function searchReddit(
  keyword: string,
  limit = 20
): Promise<RawRedditPost[]> {
  const token = await getAccessToken();
  const query = encodeURIComponent(keyword);
  const json = await redditFetch(
    `/search.json?q=${query}&sort=relevance&t=year&limit=${limit}&type=link`,
    token
  );

  const children = json?.data?.children ?? [];
  const posts: RawRedditPost[] = children
    .filter((c: any) => c.kind === "t3" && c.data)
    .map((c: any) => {
      const d = c.data;
      return {
        reddit_id: d.id as string,
        title: (d.title ?? "").slice(0, 500),
        body: (d.selftext ?? "").slice(0, 4000),
        subreddit: d.subreddit ?? "",
        author: d.author ?? "unknown",
        score: d.score ?? 0,
        num_comments: d.num_comments ?? 0,
        url: d.url_overridden_by_dest ?? `https://reddit.com${d.permalink}`,
        permalink: `https://reddit.com${d.permalink}`,
        created_utc: new Date((d.created_utc ?? 0) * 1000).toISOString(),
        comments: [] as RedditComment[],
      } satisfies RawRedditPost;
    });

  // Enrich the top N posts with comments (kept small to respect rate limits).
  const enrichCount = Math.min(posts.length, 12);
  await Promise.all(
    posts.slice(0, enrichCount).map(async (p) => {
      const path = new URL(p.permalink).pathname;
      p.comments = await fetchTopComments(path, token);
    })
  );

  return posts;
}

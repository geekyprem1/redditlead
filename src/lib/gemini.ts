import type { AnalysisResult, RedditComment } from "@/lib/types";

// Gemini 2.5 Flash served through OpenRouter's OpenAI-compatible API.
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash";

interface ChatOptions {
  temperature?: number;
  json?: boolean;
}

async function chat(prompt: string, opts: ChatOptions = {}): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY is not set");

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      // Optional attribution headers OpenRouter uses for rankings.
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      "X-Title": "ReddiLead",
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: opts.temperature ?? 0.5,
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
      messages: [{ role: "user", content: prompt }],
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`OpenRouter request failed (${res.status}): ${detail.slice(0, 300)}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new Error("OpenRouter returned an empty response");
  }
  return content;
}

/** Parse a JSON object out of a model response, tolerating ```json fences/prose. */
function parseJsonObject<T>(text: string): T {
  const cleaned = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error("Could not parse JSON from model response");
  }
}

interface PostForAnalysis {
  title: string;
  body: string;
  subreddit: string;
  comments: RedditComment[];
}

function clampScore(n: unknown): number {
  const num = typeof n === "number" ? n : Number(n);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

const INTENTS = [
  "solution_search",
  "complaint",
  "recommendation_request",
  "comparison",
  "discussion",
  "other",
] as const;

const LEVELS = ["high", "medium", "low"] as const;

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/**
 * Analyze a single Reddit post for lead-generation signals using Gemini 2.5 Flash
 * (via OpenRouter). Returns a structured AnalysisResult. Throws on hard API failure.
 */
export async function analyzePost(
  keyword: string,
  post: PostForAnalysis
): Promise<AnalysisResult> {
  const comments = post.comments
    .slice(0, 5)
    .map((c, i) => `Comment ${i + 1} (↑${c.score}): ${c.body}`)
    .join("\n");

  const prompt = `You are a B2B lead-research analyst. A user is hunting for customers and pain points related to the product/keyword: "${keyword}".

Analyze this Reddit post and decide how strong a sales opportunity it represents.

Subreddit: r/${post.subreddit}
Title: ${post.title}
Body: ${post.body || "(no body)"}
Top comments:
${comments || "(none)"}

Scoring guidance for opportunity_score (0-100):
- 85-100: author is actively looking for a solution / asking for recommendations / frustrated with a current tool and ready to switch.
- 60-84: clear pain point relevant to the keyword, but less immediate buying signal.
- 30-59: tangentially relevant discussion, weak commercial signal.
- 0-29: off-topic, purely informational, or not a real person with a need.

Respond with ONLY a JSON object using exactly these keys:
{
  "pain_point": string (one sentence describing the core problem/need),
  "intent": one of ["solution_search","complaint","recommendation_request","comparison","discussion","other"],
  "buying_intent": one of ["high","medium","low"],
  "urgency": one of ["high","medium","low"],
  "category": short market category string (e.g. marketing, sales, devtools, design, finance),
  "opportunity_score": number 0-100,
  "summary": 2-3 sentence summary of the post and why it is or isn't a good lead
}`;

  const text = await chat(prompt, { temperature: 0.4, json: true });
  const parsed = parseJsonObject<Partial<AnalysisResult>>(text);

  return {
    pain_point: String(parsed.pain_point ?? ""),
    intent: oneOf(parsed.intent, INTENTS, "other"),
    buying_intent: oneOf(parsed.buying_intent, LEVELS, "low"),
    urgency: oneOf(parsed.urgency, LEVELS, "low"),
    category: String(parsed.category ?? "other"),
    opportunity_score: clampScore(parsed.opportunity_score),
    summary: String(parsed.summary ?? ""),
  };
}

/**
 * Generate a helpful, non-spammy Reddit reply that subtly positions the user's
 * product as a possible solution without being promotional.
 */
export async function generateReply(input: {
  keyword: string;
  title: string;
  body: string;
  subreddit: string;
  painPoint?: string;
}): Promise<string> {
  const prompt = `You are a helpful, experienced Reddit user replying in r/${input.subreddit}.
Someone posted the following while you happen to work in the "${input.keyword}" space.

Title: ${input.title}
Body: ${input.body || "(no body)"}
${input.painPoint ? `Identified pain point: ${input.painPoint}` : ""}

Write a genuinely helpful reply that:
- Leads with real, specific advice that helps them regardless of any product.
- Sounds like a human redditor, not a marketer. Casual, concise, no corporate tone.
- Mentions a category of solution (not a hard sell) only if it naturally fits, and invites them to DM if they want a recommendation.
- Avoids spammy phrasing, excessive links, emojis, and hype.
- Is 3-6 sentences.

Return only the reply text, no preamble or quotation marks.`;

  const text = await chat(prompt, { temperature: 0.8 });
  return text.trim().replace(/^["']|["']$/g, "");
}

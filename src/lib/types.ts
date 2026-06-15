export type BuyingIntent = "high" | "medium" | "low";
export type Urgency = "high" | "medium" | "low";
export type UserIntent =
  | "solution_search"
  | "complaint"
  | "recommendation_request"
  | "comparison"
  | "discussion"
  | "other";

export interface Profile {
  id: string;
  email: string;
  created_at: string;
}

export interface Search {
  id: string;
  user_id: string;
  keyword: string;
  created_at: string;
}

export interface RedditComment {
  author: string;
  body: string;
  score: number;
}

export interface RedditPost {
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
  comments: RedditComment[];
  created_at: string;
  created_utc: string;
}

export interface AiAnalysis {
  id: string;
  reddit_post_id: string;
  pain_point: string;
  intent: UserIntent;
  buying_intent: BuyingIntent;
  urgency: Urgency;
  category: string;
  opportunity_score: number;
  summary: string;
}

export interface SavedLead {
  id: string;
  user_id: string;
  reddit_post_id: string;
  created_at: string;
}

/** A reddit_post joined with its ai_analysis and saved flag — the core view object. */
export interface Lead extends RedditPost {
  analysis: AiAnalysis | null;
  saved?: boolean;
}

/** Structured object the Gemini model is asked to return. */
export interface AnalysisResult {
  pain_point: string;
  intent: UserIntent;
  buying_intent: BuyingIntent;
  urgency: Urgency;
  category: string;
  opportunity_score: number;
  summary: string;
}

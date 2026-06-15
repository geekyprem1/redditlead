// Minimal hand-written Database type matching supabase/schema.sql.
// Regenerate with: npx supabase gen types typescript --project-id <ref>

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; email: string; created_at: string };
        Insert: { id: string; email: string; created_at?: string };
        Update: { id?: string; email?: string; created_at?: string };
        Relationships: [];
      };
      searches: {
        Row: { id: string; user_id: string; keyword: string; created_at: string };
        Insert: { id?: string; user_id: string; keyword: string; created_at?: string };
        Update: { id?: string; user_id?: string; keyword?: string; created_at?: string };
        Relationships: [];
      };
      reddit_posts: {
        Row: {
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
          comments: Json;
          created_utc: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          search_id: string;
          reddit_id: string;
          title: string;
          body?: string;
          subreddit: string;
          author: string;
          score?: number;
          num_comments?: number;
          url: string;
          permalink: string;
          comments?: Json;
          created_utc?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reddit_posts"]["Insert"]>;
        Relationships: [];
      };
      ai_analysis: {
        Row: {
          id: string;
          reddit_post_id: string;
          pain_point: string;
          intent: string;
          buying_intent: string;
          urgency: string;
          category: string;
          opportunity_score: number;
          summary: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          reddit_post_id: string;
          pain_point?: string;
          intent?: string;
          buying_intent?: string;
          urgency?: string;
          category?: string;
          opportunity_score?: number;
          summary?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ai_analysis"]["Insert"]>;
        Relationships: [];
      };
      saved_leads: {
        Row: { id: string; user_id: string; reddit_post_id: string; created_at: string };
        Insert: { id?: string; user_id: string; reddit_post_id: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["saved_leads"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

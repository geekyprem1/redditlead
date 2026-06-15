import type { BuyingIntent, Urgency } from "@/lib/types";

/** Tailwind classes for the opportunity-score pill, bucketed by value. */
export function scoreColor(score: number): string {
  if (score >= 80) return "bg-emerald-100 text-emerald-700 ring-emerald-600/20";
  if (score >= 60) return "bg-amber-100 text-amber-700 ring-amber-600/20";
  if (score >= 40) return "bg-orange-100 text-orange-700 ring-orange-600/20";
  return "bg-neutral-100 text-neutral-600 ring-neutral-500/20";
}

export function intentVariant(
  intent: BuyingIntent
): "success" | "warning" | "muted" {
  if (intent === "high") return "success";
  if (intent === "medium") return "warning";
  return "muted";
}

export function urgencyVariant(urgency: Urgency): "success" | "warning" | "muted" {
  if (urgency === "high") return "success";
  if (urgency === "medium") return "warning";
  return "muted";
}

export function titleCase(s: string): string {
  return (s ?? "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Whether a lead counts as "high intent" for the dashboard metric. */
export function isHighIntent(opportunityScore: number, buyingIntent: string): boolean {
  return opportunityScore >= 70 || buyingIntent === "high";
}

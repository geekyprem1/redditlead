import Link from "next/link";
import {
  Search,
  Brain,
  Target,
  Bookmark,
  MessageSquareReply,
  Gauge,
  ArrowRight,
  Check,
  Sparkles,
  Quote,
} from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STEPS = [
  {
    icon: Search,
    title: "Search a keyword",
    desc: "Type what your customers care about — “email marketing”, “seo tool”, “lead generation”.",
  },
  {
    icon: Brain,
    title: "AI analyzes every post",
    desc: "Gemini reads the post, body and top comments to extract pain points and buying signals.",
  },
  {
    icon: Gauge,
    title: "Get scored opportunities",
    desc: "Each post gets a 0–100 opportunity score so you act on the hottest leads first.",
  },
];

const FEATURES = [
  {
    icon: Target,
    title: "Pain-point extraction",
    desc: "Know exactly what each person is struggling with, summarized in one line.",
  },
  {
    icon: Gauge,
    title: "Opportunity scoring",
    desc: "A single 0–100 score ranks every post by how ready-to-buy the author is.",
  },
  {
    icon: Brain,
    title: "Buying & intent signals",
    desc: "Buying intent, urgency, user intent and category — structured and filterable.",
  },
  {
    icon: MessageSquareReply,
    title: "AI reply generator",
    desc: "Draft a helpful, non-spammy, Reddit-friendly reply in one click. Copy and go.",
  },
  {
    icon: Bookmark,
    title: "Saved leads",
    desc: "Bookmark the best opportunities and come back to them in your saved list.",
  },
  {
    icon: Sparkles,
    title: "Built for outreach",
    desc: "Jump straight to the original thread with full context to start a real conversation.",
  },
];

const FAQ = [
  {
    q: "How does ReddiLead find leads?",
    a: "You enter a keyword and ReddiLead searches public Reddit posts, then uses Gemini 2.5 Flash to analyze each one for pain points, buying intent and an opportunity score.",
  },
  {
    q: "Is this allowed on Reddit?",
    a: "ReddiLead only reads public posts and helps you write genuinely helpful replies. You post manually — we never spam or automate posting. Always follow each subreddit's rules.",
  },
  {
    q: "What does the opportunity score mean?",
    a: "It's a 0–100 estimate of how strong a sales opportunity a post is — higher means the author is more actively looking for a solution like yours.",
  },
  {
    q: "Who is ReddiLead for?",
    a: "SaaS founders, agencies, freelancers, indie hackers and marketers who want warm, high-intent conversations instead of cold outreach.",
  },
  {
    q: "Do I need a Reddit API key?",
    a: "No. ReddiLead works out of the box. Adding Reddit API credentials simply raises your rate limits for heavier usage.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 hero-grid" aria-hidden />
          <div className="absolute inset-0 amber-glow" aria-hidden />
          <div className="container relative py-20 sm:py-28">
            <div className="mx-auto max-w-3xl text-center">
              <Badge
                variant="outline"
                className="mb-6 animate-fade-up gap-1.5 border-primary/30 bg-primary/5 text-primary"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI-powered Reddit lead discovery
              </Badge>
              <h1 className="animate-fade-up text-4xl font-bold tracking-tight sm:text-6xl">
                Find Customers on Reddit
                <br />
                <span className="text-primary">Before Your Competitors Do</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-lg text-muted-foreground">
                Discover pain points, buying signals and high-intent opportunities from
                Reddit in minutes — scored and ranked by AI.
              </p>
              <div className="mt-8 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" asChild className="h-12 px-8 text-base">
                  <Link href="/signup">
                    Start Free Trial <ArrowRight />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base">
                  <Link href="#how">See how it works</Link>
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                No credit card required · Set up in 2 minutes
              </p>
            </div>

            <div className="mx-auto mt-16 max-w-4xl animate-fade-up">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* PROBLEM */}
        <section className="border-t bg-muted/30 py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Your next customers are on Reddit right now
              </h2>
              <p className="mt-4 text-muted-foreground">
                Thousands of people complain about tools, ask for recommendations and
                describe their problems every day. Finding them by hand is impossible.
              </p>
            </div>
            <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-3">
              {[
                ["Endless scrolling", "Hours lost reading threads that go nowhere."],
                ["Missed buying signals", "The hottest leads get buried and forgotten."],
                ["Cold, generic outreach", "Spray-and-pray DMs that get ignored."],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-xl border bg-card p-6">
                  <div className="text-sm font-semibold text-destructive">✕ {title}</div>
                  <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="muted" className="mb-4">
                How it works
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                From keyword to conversation in 3 steps
              </h2>
            </div>
            <div className="mx-auto mt-14 grid max-w-5xl gap-8 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <div key={step.title} className="relative text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <step.icon className="h-6 w-6" />
                  </div>
                  <div className="mt-2 text-xs font-semibold text-primary">
                    STEP {i + 1}
                  </div>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="border-t bg-muted/30 py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="muted" className="mb-4">
                Features
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Everything you need to turn Reddit into pipeline
              </h2>
            </div>
            <div className="mx-auto mt-14 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="group rounded-xl border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-105">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS (placeholder) */}
        <section className="py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="muted" className="mb-4">
                Loved by builders
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Founders are finding leads they&apos;d have missed
              </h2>
            </div>
            <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
              {[
                ["Indie hacker", "Found 14 warm leads in an afternoon. This is my new favorite channel."],
                ["Agency owner", "We use ReddiLead to source prospects for clients. The scoring saves hours."],
                ["SaaS founder", "Reddit went from noise to our #2 acquisition source in a month."],
              ].map(([role, quote]) => (
                <figure key={role} className="rounded-xl border bg-card p-6">
                  <Quote className="h-6 w-6 text-primary/40" />
                  <blockquote className="mt-3 text-sm leading-relaxed text-foreground/90">
                    {quote}
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {role.slice(0, 1)}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">{role}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING (placeholder) */}
        <section id="pricing" className="border-t bg-muted/30 py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="muted" className="mb-4">
                Pricing
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Simple, founder-friendly pricing
              </h2>
              <p className="mt-4 text-muted-foreground">
                Start free. Upgrade when Reddit becomes your favorite channel.
              </p>
            </div>
            <div className="mx-auto mt-14 grid max-w-3xl gap-6 sm:grid-cols-2">
              {[
                {
                  name: "Free",
                  price: "$0",
                  tagline: "For trying it out",
                  features: ["Keyword search", "AI analysis & scoring", "Saved leads", "AI reply drafts"],
                  cta: "Start free",
                  highlight: false,
                },
                {
                  name: "Pro",
                  price: "$29",
                  tagline: "Coming soon",
                  features: ["Everything in Free", "Unlimited searches", "Priority AI analysis", "Export & filters"],
                  cta: "Start free",
                  highlight: true,
                },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`relative rounded-2xl border p-6 ${
                    plan.highlight
                      ? "border-primary bg-card shadow-lg shadow-primary/10"
                      : "bg-card"
                  }`}
                >
                  {plan.highlight && (
                    <Badge className="absolute -top-3 right-6">Most popular</Badge>
                  )}
                  <div className="text-sm font-medium text-muted-foreground">{plan.name}</div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">/mo</span>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{plan.tagline}</div>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    className="mt-6 w-full"
                    variant={plan.highlight ? "default" : "outline"}
                  >
                    <Link href="/signup">{plan.cta}</Link>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="muted" className="mb-4">
                FAQ
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Frequently asked questions
              </h2>
            </div>
            <div className="mx-auto mt-12 max-w-2xl divide-y rounded-xl border bg-card">
              {FAQ.map((item) => (
                <details key={item.q} className="group px-6 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between py-5 font-medium">
                    {item.q}
                    <span className="ml-4 text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 text-sm text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-24">
          <div className="container">
            <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl bg-neutral-950 px-8 py-16 text-center">
              <div className="absolute inset-0 amber-glow opacity-70" aria-hidden />
              <div className="relative">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Start finding high-intent leads today
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-white/70">
                  Join founders turning Reddit threads into real conversations and customers.
                </p>
                <Button size="lg" asChild className="mt-8 h-12 px-8 text-base">
                  <Link href="/signup">
                    Start Free Trial <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

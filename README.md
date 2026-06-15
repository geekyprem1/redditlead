# ReddiLead

**Find high-intent customers and pain points from Reddit using AI.**

ReddiLead lets SaaS founders, agencies, freelancers, indie hackers and marketers
search Reddit by keyword, automatically analyze every post with Gemini 2.5 Flash,
score each one as a sales opportunity, and save the best leads — all from a clean,
premium dashboard.

> Search → Analyze → Score → Save

---

## ✨ Features (MVP)

- **Email auth** — signup, login, logout, protected dashboard (Supabase Auth)
- **Keyword search** — pulls Reddit posts (title, body, comments, subreddit, author, upvotes, date)
- **AI analysis engine** — pain point, user intent, buying intent, urgency, category, opportunity score
- **Opportunity dashboard** — metrics + a table ranked by opportunity score
- **Lead details page** — original post, top comments, AI summary & analysis
- **AI reply generator** — helpful, non-spammy, Reddit-friendly reply with a copy button
- **Saved leads** — bookmark and revisit your best opportunities

---

## 🧱 Tech Stack

| Layer      | Tech                                              |
| ---------- | ------------------------------------------------- |
| Framework  | Next.js 15 (App Router) + TypeScript              |
| Styling    | TailwindCSS + shadcn/ui (amber/orange, light-first) |
| Backend    | Supabase (Postgres + Auth + RLS)                  |
| AI         | Google Gemini 2.5 Flash via OpenRouter            |
| Deploy     | Vercel                                            |

---

## 📁 Project Structure

```
reddilead/
├─ supabase/
│  └─ schema.sql                 # tables, triggers, RLS policies
├─ src/
│  ├─ middleware.ts              # session refresh + route protection
│  ├─ app/
│  │  ├─ layout.tsx              # root layout + Toaster
│  │  ├─ globals.css             # theme tokens (amber/orange, light-first)
│  │  ├─ page.tsx                # landing page
│  │  ├─ auth/callback/route.ts  # email-confirm redirect handler
│  │  ├─ (auth)/                 # login + signup (route group)
│  │  │  ├─ actions.ts           # signIn / signUp / signOut server actions
│  │  │  ├─ auth-form.tsx
│  │  │  ├─ login/page.tsx
│  │  │  └─ signup/page.tsx
│  │  ├─ (app)/                  # protected app shell (route group)
│  │  │  ├─ layout.tsx           # sidebar + topbar
│  │  │  ├─ dashboard/page.tsx   # metrics + leads table + search
│  │  │  ├─ leads/[id]/page.tsx  # lead detail + AI reply
│  │  │  └─ saved/page.tsx       # saved leads
│  │  └─ api/
│  │     ├─ search/route.ts      # Reddit fetch + Gemini analysis pipeline
│  │     ├─ reply/route.ts       # AI reply generator
│  │     └─ saved/route.ts       # save / unsave a lead
│  ├─ components/
│  │  ├─ ui/                     # shadcn primitives
│  │  ├─ dashboard/              # search box, table, save button, reply gen…
│  │  ├─ marketing/              # navbar, footer, dashboard preview
│  │  └─ logo.tsx
│  └─ lib/
│     ├─ supabase/{client,server,middleware}.ts
│     ├─ database.types.ts       # typed schema
│     ├─ reddit.ts               # Reddit search + comments
│     ├─ gemini.ts               # Gemini 2.5 Flash via OpenRouter (analysis + replies)
│     ├─ queries.ts              # data-access layer
│     ├─ leads.ts                # scoring/intent display helpers
│     ├─ types.ts
│     └─ utils.ts
├─ .env.example
└─ package.json
```

---

## 🗄️ Database Schema

Tables (see [`supabase/schema.sql`](supabase/schema.sql)):

- **profiles** — `id`, `email`, `created_at` (auto-created on signup via trigger)
- **searches** — `id`, `user_id`, `keyword`, `created_at`
- **reddit_posts** — `id`, `search_id`, `reddit_id`, `title`, `body`, `subreddit`, `author`, `score`, `num_comments`, `url`, `permalink`, `comments` (jsonb), `created_utc`, `created_at`
- **ai_analysis** — `id`, `reddit_post_id`, `pain_point`, `intent`, `buying_intent`, `urgency`, `category`, `opportunity_score`, `summary`
- **saved_leads** — `id`, `user_id`, `reddit_post_id`

All tables have **Row Level Security** enabled so a user can only ever read/write
their own data.

---

## 🚀 Getting Started (Local)

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and **Run**.
3. Go to **Project Settings → API** and copy your `URL`, `anon` key and `service_role` key.
4. (Optional, recommended) **Authentication → Providers → Email**: turn **off**
   "Confirm email" for the fastest local testing, or leave it on to test the
   full confirmation flow (`/auth/callback`).
5. **Authentication → URL Configuration**: add `http://localhost:3000/**` to the
   redirect allow-list.

### 3. Get an OpenRouter API key

Create one at [openrouter.ai/keys](https://openrouter.ai/keys). ReddiLead calls
Gemini 2.5 Flash (`google/gemini-2.5-flash`) through OpenRouter's OpenAI-compatible
API — make sure your OpenRouter account has credits.

### 4. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in the values (see the list below).

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🔑 Environment Variables

| Variable                        | Required | Description                                                  |
| ------------------------------- | :------: | ------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      |    ✅    | Supabase project URL                                          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` |    ✅    | Supabase anon/public key                                      |
| `SUPABASE_SERVICE_ROLE_KEY`     |    ▫️    | Service-role key (server-only; reserved for admin tasks)      |
| `OPENROUTER_API_KEY`            |    ✅    | OpenRouter API key — Gemini 2.5 Flash (AI analysis + replies)  |
| `OPENROUTER_MODEL`              |    ▫️    | Override model id (default `google/gemini-2.5-flash`)         |
| `REDDIT_CLIENT_ID`              |    ▫️    | Reddit app id — raises rate limits (falls back to public API) |
| `REDDIT_CLIENT_SECRET`          |    ▫️    | Reddit app secret                                             |
| `REDDIT_USER_AGENT`             |    ▫️    | Custom user agent, e.g. `reddilead/1.0 (by /u/you)`           |
| `NEXT_PUBLIC_SITE_URL`          |    ✅    | App origin — `http://localhost:3000` locally, prod URL live   |

> Reddit credentials are optional: ReddiLead uses Reddit's public JSON endpoints by
> default and only needs an app (type **script** at
> [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps)) for higher rate limits.

---

## 🧪 Scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm run start      # run the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

---

## ▲ Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel → **New Project**, import the repo (framework auto-detected as Next.js).
3. Add all environment variables from the table above under
   **Settings → Environment Variables**. Set `NEXT_PUBLIC_SITE_URL` to your
   Vercel production URL (e.g. `https://reddilead.vercel.app`).
4. In **Supabase → Authentication → URL Configuration**, add your Vercel URL
   (`https://your-app.vercel.app/**`) to the redirect allow-list, and set the
   Site URL.
5. **Deploy.**

The `/api/search` route can run up to 60s (`maxDuration = 60`) to allow Reddit
fetching + parallel Gemini analysis.

---

## 📝 Notes & Scope

This is an **MVP** focused on **Search → Analyze → Score → Save**. By design it does
**not** include teams, billing/Stripe, multi-workspace, a Chrome extension,
notifications, competitor tracking or email reports.

ReddiLead reads only public Reddit data and helps you draft genuine, helpful
replies — you always post manually. Respect each subreddit's rules and Reddit's
content policy.

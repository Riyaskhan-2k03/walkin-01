# WalkInAI

Match candidates to walk-in job drives using AI-powered resume parsing.

## Stack

- **Next.js 14** (App Router, server components + client islands)
- **Supabase** — Postgres database + Row Level Security
- **OpenAI GPT-4o-mini** — skill extraction from resume PDFs
- **pdf-parse** — server-side PDF text extraction
- **Tailwind CSS** — styling

---

## Setup

### 1. Install dependencies

```bash
cd walkinai
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New project
2. Open the **SQL Editor** and run the entire contents of `database/schema.sql`
3. Copy your **Project URL** and **anon public key** from Settings → API

### 3. Get an OpenAI API key

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create a new secret key

### 4. Configure environment variables

Edit `.env.local` and fill in your real values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
OPENAI_API_KEY=sk-your-openai-key-here
```

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How it works

```
User uploads PDF
      │
      ▼
POST /api/extract-skills
  pdf-parse → raw text
  OpenAI GPT-4o-mini → ["React", "JavaScript", ...]
      │
      ▼
POST /api/match
  Upsert user row in Supabase
  Fetch all upcoming jobs
  calculateMatch(userSkills, jobSkills) → 0–100 score
  Upsert match rows
      │
      ▼
Dashboard / Jobs pages
  Read matches from Supabase
  Sort by score descending
  Highlight matched vs missing skills
```

### `calculateMatch(userSkills, jobSkills)`

Pure function in `lib/matching.ts`. Case-insensitive intersection:

```
score = (matched skills / total job skills) × 100
```

Example: user has `["React", "JavaScript", "Python"]`, job needs `["React", "JavaScript", "CSS"]` → 2/3 = **67%**

---

## Project structure

```
walkinai/
├── app/
│   ├── layout.tsx              # Root layout + nav
│   ├── page.tsx                # Landing page (server component)
│   ├── upload/page.tsx         # Resume upload page
│   ├── jobs/
│   │   ├── page.tsx            # Jobs listing (server component, ISR)
│   │   └── JobsClient.tsx      # Filter + match scoring (client)
│   ├── dashboard/page.tsx      # Personalised matches (client)
│   └── api/
│       ├── extract-skills/route.ts   # POST: PDF → skills via OpenAI
│       └── match/route.ts            # POST: save user + compute matches
├── components/
│   ├── JobCard.tsx             # Reusable job card with match badge
│   └── ResumeUpload.tsx        # Upload form + progress flow
├── lib/
│   ├── supabase.ts             # Supabase client singleton
│   ├── openai.ts               # OpenAI client singleton
│   └── matching.ts             # calculateMatch, matchedSkills, missingSkills
├── types/index.ts              # User, Job, Match interfaces
├── database/schema.sql         # Run in Supabase SQL Editor
└── .env.local                  # Your secrets (never commit this)
```

---

## Adding real jobs

Insert rows directly into Supabase, or build an admin route. Example:

```sql
insert into jobs (company, role, location, venue, walkin_date, walkin_time, skills, category)
values (
  'Zoho Corporation',
  'Frontend Developer',
  'Chennai, Siruseri',
  'Zoho Campus, Estancia IT Park',
  '2026-06-15',
  '9 AM – 1 PM',
  array['JavaScript', 'React', 'CSS', 'HTML', 'Git'],
  'tech'
);
```

---

## Deploying to Vercel

```bash
npx vercel
```

Add the three environment variables in the Vercel dashboard under Project → Settings → Environment Variables.

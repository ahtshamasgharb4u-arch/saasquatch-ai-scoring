# 🎯 SaaSQuatch — AI-Powered Lead Scoring Layer
### Caprae Capital | Full Stack Developer Submission

> **Challenge:** Enhance [SaaSQuatch Leads](https://www.saasquatchleads.com/) within a 5-hour build window.  
> **Feature Built:** AI Lead Scoring & Prioritization — transforms raw scraped contacts into a ranked, acquisition-ready pipeline.

---

## 📌 Table of Contents

- [Demo](#demo)
- [The Problem I Solved](#the-problem-i-solved)
- [Feature Overview](#feature-overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Design Decisions](#design-decisions)
- [Tradeoffs & What I'd Do With More Time](#tradeoffs--what-id-do-with-more-time)

---

## 🎬 Demo

> 📹 [Video Walkthrough](#) — *(link to Loom / YouTube unlisted)*  
> 🌐 [Live Demo](#) — *(link to Vercel deployment)*

---

## 🧩 The Problem I Solved

SaaSQuatch already does the hard work of finding business contacts at scale. But a flat list of 500 leads is only as good as the time a searcher has to manually qualify them.

For acquisition entrepreneurs, **not all leads are equal**. A 62-year-old owner of a 20-year-old HVAC company in the Sun Belt with no digital marketing presence is a dramatically different prospect than a 35-year-old owner of a 2-year-old e-commerce brand.

**The gap:** No scoring. No prioritization. No rationale. Just a spreadsheet.

**My solution:** An AI-powered enrichment layer that ingests each scraped lead, scores it 0–100 on acquisition-readiness, and surfaces a plain-English explanation — so searchers can focus their energy on the top 10%, not the whole list.

---

## ✨ Feature Overview

| Feature | Description |
|---|---|
| **AI Lead Score (0–100)** | GPT-4o-mini scores each lead on acquisition-readiness signals |
| **Tier Badges** | Hot 🔥 / Warm 🌤 / Cold ❄️ visual classification |
| **Score Rationale** | Plain-English explanation per lead ("Owner has 18+ years tenure, minimal digital footprint — classic exit-stage profile") |
| **Filter by Score** | Slider to show only leads above a minimum score threshold |
| **Export** | One-click CSV export of scored leads |
| **CRM Webhook** | Optional push to HubSpot / Zapier webhook on export |
| **Caching** | Redis TTL cache — no duplicate LLM calls within 72 hours |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│  React + TailwindCSS (Vercel)                               │
│  ┌─────────────┐   ┌──────────────┐   ┌─────────────────┐  │
│  │ Results     │   │ Score Badge  │   │ Lead Detail     │  │
│  │ Table       │──▶│ + Filter Bar │──▶│ Drawer (AI why) │  │
│  └─────────────┘   └──────────────┘   └─────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │ REST API
┌──────────────────────────▼──────────────────────────────────┐
│                        BACKEND                              │
│  Node.js / Express (Railway)                                │
│                                                             │
│  POST /api/score-leads                                      │
│       │                                                     │
│       ├──▶ Redis Cache Check (Upstash, TTL 72h)             │
│       │         │ miss                                      │
│       │         ▼                                           │
│       └──▶ OpenAI GPT-4o-mini  ──▶  Score + Rationale      │
│                                           │                 │
│                                           ▼                 │
│                                    PostgreSQL (Supabase)    │
│                                    Store scored lead        │
└─────────────────────────────────────────────────────────────┘
```

**Data flow:**
1. User triggers scrape on SaaSQuatch (existing functionality)
2. Raw leads array sent to `/api/score-leads`
3. Each lead checked against Redis cache (keyed by business domain)
4. Cache miss → GPT-4o-mini prompt with structured lead fields
5. Score + rationale returned, stored in Postgres, cached in Redis
6. Frontend renders enriched table with badge + expandable rationale

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | React 18, TailwindCSS, Vite | Fast dev cycle, utility-first styling |
| **Backend** | Node.js 20, Express | Lightweight, familiar in JS-heavy stacks |
| **AI Scoring** | OpenAI GPT-4o-mini | Low latency, low cost, strong structured output |
| **Cache** | Upstash Redis (serverless) | Zero-infra Redis, generous free tier |
| **Database** | Supabase PostgreSQL | Instant REST + Auth, excellent DX |
| **Frontend Host** | Vercel | Zero-config CI/CD from GitHub |
| **API Host** | Railway | Simple Node deployments, auto-scaling |
| **Cloud** | AWS us-east-1 (via managed layers) | No raw infra setup needed in 5hr window |

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js 20+
- npm or yarn
- Supabase account (free tier)
- Upstash account (free tier)
- OpenAI API key

---

### 1. Clone the repository

```bash
git clone https://github.com/[your-username]/saasquatch-ai-scoring.git
cd saasquatch-ai-scoring
```

---

### 2. Install dependencies

```bash
# Backend
cd api
npm install

# Frontend
cd ../client
npm install
```

---

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the following SQL in the Supabase SQL editor:

```sql
CREATE TABLE scored_leads (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain      TEXT NOT NULL,
  business    JSONB NOT NULL,
  score       INT NOT NULL,
  tier        TEXT NOT NULL CHECK (tier IN ('hot','warm','cold')),
  rationale   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_scored_leads_domain ON scored_leads(domain);
CREATE INDEX idx_scored_leads_score  ON scored_leads(score DESC);
```

3. Copy your **Project URL** and **anon public key** from Project Settings → API.

---

### 4. Set up Upstash Redis

1. Create a Redis database at [upstash.com](https://upstash.com)
2. Copy your **UPSTASH_REDIS_REST_URL** and **UPSTASH_REDIS_REST_TOKEN**

---

### 5. Configure environment variables

```bash
cp api/.env.example api/.env
cp client/.env.example client/.env
```

Fill in values (see [Environment Variables](#environment-variables) below).

---

### 6. Run locally

```bash
# Terminal 1 — API server
cd api
npm run dev
# Runs on http://localhost:3001

# Terminal 2 — React client
cd client
npm run dev
# Runs on http://localhost:5173
```

---

### 7. Deploy

**Frontend → Vercel**
```bash
cd client
npx vercel --prod
```

**Backend → Railway**
```bash
cd api
railway up
```

---

## 🔐 Environment Variables

### `api/.env`

```env
# OpenAI
OPENAI_API_KEY=sk-...

# Supabase
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...

# Upstash Redis
UPSTASH_REDIS_REST_URL=https://xxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=AX...

# Server
PORT=3001
NODE_ENV=development
```

### `client/.env`

```env
VITE_API_BASE_URL=http://localhost:3001
```

---

## 📡 API Reference

### `POST /api/score-leads`

Score a batch of scraped leads.

**Request body:**
```json
{
  "leads": [
    {
      "businessName": "Apex HVAC Services",
      "ownerName": "Gary Thornton",
      "industry": "HVAC / Home Services",
      "yearsInBusiness": 22,
      "estimatedRevenue": "$1M–$5M",
      "location": "Phoenix, AZ",
      "website": "apexhvacaz.com",
      "hasActiveMarketing": false
    }
  ]
}
```

**Response:**
```json
{
  "results": [
    {
      "domain": "apexhvacaz.com",
      "score": 84,
      "tier": "hot",
      "rationale": "22-year-old owner-operated HVAC business with no active digital marketing and estimated revenue in the $1M–$5M band. Classic exit-stage profile in a high-demand trade services sector. Sun Belt geography adds buyer competition risk but strong underlying demand.",
      "cached": false
    }
  ]
}
```

---

### `GET /api/leads?minScore=70&tier=hot`

Retrieve stored scored leads with optional filters.

| Param | Type | Description |
|---|---|---|
| `minScore` | int | Minimum score threshold (0–100) |
| `tier` | string | Filter by tier: `hot`, `warm`, `cold` |
| `limit` | int | Max results (default: 50) |
| `offset` | int | Pagination offset |

---

### `GET /api/leads/:domain`

Retrieve the most recent score for a specific business domain.

---

### `POST /api/export`

Export scored leads as CSV. Optionally triggers CRM webhook.

**Request body:**
```json
{
  "leadIds": ["uuid1", "uuid2"],
  "webhookUrl": "https://hooks.zapier.com/..."
}
```

---

## 🎨 Design Decisions

**Why AI scoring over rule-based scoring?**  
Rule-based systems (years in business > 15 = +20 points, etc.) are brittle and easy to game. GPT-4o-mini can reason across the combination of signals — a 10-year-old business with $10M revenue in a consolidating industry is scored very differently than a 10-year-old lifestyle shop in a declining sector. The LLM handles nuance; rules don't.

**Why GPT-4o-mini over GPT-4o?**  
Latency and cost. At ~$0.15 per million input tokens, scoring 500 leads costs under $0.10. GPT-4o at ~$5 per million is 33× more expensive for a task where reasoning depth is not the bottleneck — structured output quality is nearly identical.

**Why Redis TTL of 72 hours?**  
Business profiles don't change day-to-day. A 72-hour cache window eliminates redundant API calls for the same domain without letting scores go stale. Power users running weekly pipeline refreshes get fresh scores; daily users see no unnecessary latency.

**Why Supabase over raw Postgres?**  
The Supabase managed layer gives instant REST, Row Level Security, and a built-in dashboard for debugging — all critical for a 5-hour build. The underlying database is standard Postgres, so migration to raw AWS RDS is trivial if scale demands it.

---

## ⚖️ Tradeoffs & What I'd Do With More Time

| With More Time | Approach |
|---|---|
| **Enrichment APIs** | Integrate Clearbit / Hunter.io to fill gaps in scraped data (owner LinkedIn, email verify, funding history) before scoring |
| **Score explainability dashboard** | Admin view showing score distribution, avg score by industry/geography, drift over time |
| **Fine-tuned scoring model** | Collect user feedback (thumbs up/down on scores) and fine-tune a smaller model on Caprae's actual deal outcomes data |
| **Real-time scraping integration** | WebSocket push to update score badges as scraping completes, instead of batch-on-submit |
| **CRM bi-directional sync** | Full HubSpot integration: pull deal stage back from CRM to update lead status in SaaSQuatch |

---

## 📁 Repository Structure

```
saasquatch-ai-scoring/
├── api/
│   ├── routes/
│   │   ├── score.js          # POST /api/score-leads
│   │   ├── leads.js          # GET  /api/leads
│   │   └── export.js         # POST /api/export
│   ├── services/
│   │   ├── openai.js         # GPT-4o-mini scoring prompt
│   │   ├── cache.js          # Upstash Redis wrapper
│   │   └── db.js             # Supabase client
│   ├── .env.example
│   └── index.js
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LeadsTable.jsx
│   │   │   ├── ScoreBadge.jsx
│   │   │   ├── LeadDrawer.jsx
│   │   │   └── FilterBar.jsx
│   │   ├── hooks/
│   │   │   └── useScoring.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── vite.config.js
├── README.md
└── LICENSE
```

---

## 📄 License

MIT — see [LICENSE](./LICENSE) for details.

---

*Built by [Your Name] for the Caprae Capital Full Stack Developer pre-screening challenge.*  
*Contact: [your.email@domain.com]*

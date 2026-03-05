# PRD: SolScope — On-Chain Intelligence Platform

> **Version**: 1.0
> **Date**: 2026-03-05
> **Status**: Draft
> **Author**: Engineering Team

---

## 1. Overview

### 1.1 Problem Statement

On-chain analytics di Solana saat ini punya 3 masalah besar:

1. **Tidak bisa dipahami** — Tools seperti Bubblemaps menampilkan visualisasi tapi tidak menjelaskan artinya. User awam melihat bubble map dan tidak tahu harus menyimpulkan apa.
2. **Terlalu teknis** — Dune Analytics butuh SQL. Nansen seharga $1000+/mo. Tidak ada solusi yang accessible untuk semua orang.
3. **Tidak actionable** — Data ditampilkan tanpa konteks. User tidak tahu apakah pattern yang mereka lihat itu bullish, bearish, aman, atau scam.

### 1.2 Solution

**SolScope** adalah platform on-chain intelligence untuk Solana yang menggabungkan:
- **Visual analytics** (bubble maps, flow diagrams, charts)
- **AI Explainer** (LLM menjelaskan setiap output dalam bahasa manusia)
- **Interactive Q&A** (user bisa tanya follow-up tentang data)
- **One-click operation** (paste address → instant intelligence)

### 1.3 Vision Statement

```
"Siapapun bisa jadi on-chain analyst — tanpa perlu bisa SQL,
 tanpa perlu paham blockchain, cukup paste address dan tanya."
```

### 1.4 Target Users

| Persona | Description | Need |
|---------|-------------|------|
| **Crypto Beginner** | Baru masuk crypto, ingin riset token sebelum beli | "Apakah token ini aman?" |
| **Content Creator** | CT (Crypto Twitter) analyst, thread writer | "Kasih data buat thread" |
| **Trader** | Active trader, perlu cek wallet/token cepat | "Smart money beli apa?" |
| **Developer** | Builder yang butuh embed analytics | "API untuk app saya" |
| **Researcher** | Deep-dive investigator, fraud detector | "Trace fund flow" |

---

## 2. Product Requirements

### 2.1 Core Features (MVP — Phase 1)

#### F1: Instant Explorer
- **Input**: User paste Solana wallet address atau token mint address
- **Output**: Auto-generated analytics dashboard containing:
  - Bubble Map (holder distribution)
  - Transaction Flow diagram (fund sources & destinations)
  - Basic Statistics (total tx, volume, top counterparties)
  - AI Explanation (natural language summary)
  - Risk Score (LOW / MEDIUM / HIGH / CRITICAL)

#### F2: AI Explainer Panel
- Setiap visualisasi memiliki panel AI explanation di sampingnya
- LLM (Claude API) menerima raw analysis data dan menghasilkan:
  - **What**: Apa yang ditampilkan di visual
  - **Why it matters**: Kenapa data ini penting
  - **Risk assessment**: Apakah ada red flags
  - **Context**: Perbandingan dengan pattern umum
- Adapt ke experience level user (Beginner / Intermediate / Advanced)

#### F3: Follow-up Chat
- User bisa tanya follow-up tentang data yang sudah di-generate
- Contoh: "Wallet terbesar itu siapa?", "Apa artinya cluster ini?", "Token ini aman gak?"
- Chat context-aware (tahu data apa yang sedang dilihat user)

#### F4: Share & Export
- One-click share dashboard via URL
- Export as PNG/PDF untuk content creation
- Embed code untuk blog/website

### 2.2 Extended Features (Phase 2)

#### F5: Dashboard Builder
- Drag & drop widget library
- Custom dashboard dari multiple data sources
- Save & share custom dashboards
- Auto-refresh interval

#### F6: Alerts & Monitoring
- Whale alert (wallet movement > threshold)
- Token alert (holder concentration change)
- Smart money tracking (follow specific wallets)
- Delivery: Web push, Telegram, Email

#### F7: API Access
- REST API for developers
- Embed widgets (iframe) for dApps
- Webhook integration

### 2.3 Future Features (Phase 3)

#### F8: Multi-chain Support
- Expand to Base, Ethereum, etc.

#### F9: AI Agent Mode
- Autonomous monitoring & content generation
- Auto-generate Twitter threads from on-chain events
- Scheduled reports

---

## 3. Technical Architecture

### 3.1 System Architecture

```
┌──────────────────────────────────────────────────────┐
│                    FRONTEND                          │
│            Next.js 15 + TypeScript                   │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │  Explorer   │ │  AI Chat   │ │  Dashboard │      │
│  │  Page       │ │  Panel     │ │  Builder   │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │               │              │              │
│  ┌─────▼───────────────▼──────────────▼──────┐      │
│  │         Visualization Engine              │      │
│  │    D3.js (bubble map, force graph)        │      │
│  │    Recharts (line, bar, area charts)      │      │
│  │    Custom Sankey (flow diagrams)          │      │
│  └───────────────────────────────────────────┘      │
├──────────────────────────────────────────────────────┤
│                    BACKEND API                       │
│              Hono.js + TypeScript                    │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │  Query     │ │  Analysis  │ │  AI        │      │
│  │  Engine    │ │  Engine    │ │  Engine    │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │               │              │              │
│  ┌─────▼───────────────▼──────────────▼──────┐      │
│  │              Service Layer                │      │
│  │  ├─ HeliusService (API integration)       │      │
│  │  ├─ AnalysisService (clustering, scoring) │      │
│  │  ├─ AIService (Claude API)                │      │
│  │  └─ CacheService (Redis)                  │      │
│  └───────────────────────────────────────────┘      │
├──────────────────────────────────────────────────────┤
│                  EXTERNAL SERVICES                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│  │ Helius   │ │ Claude   │ │ Redis    │            │
│  │ APIs     │ │ API      │ │ Cache    │            │
│  └──────────┘ └──────────┘ └──────────┘            │
└──────────────────────────────────────────────────────┘
```

### 3.2 Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS v4 | SSR + App Router, fast iteration |
| **UI Components** | React Bits (reactbits.dev) + Radix UI | React Bits for animated/interactive components, Radix for headless UI primitives |
| **Visualization** | D3.js, Recharts | D3 for custom bubble maps, Recharts for standard charts |
| **State** | Zustand + TanStack Query | Lightweight state + server state management |
| **Backend** | Hono.js on Node.js | Lightweight, fast, TypeScript-native |
| **AI** | Claude API (claude-sonnet-4-6) | Best reasoning for analysis explanation |
| **Data** | Helius APIs | Solana-native, fastest archival data |
| **Cache** | Redis (Upstash) | Serverless Redis, cache API responses |
| **Database** | PostgreSQL (Neon) | User accounts, saved dashboards, analysis history |
| **Deployment** | Vercel (frontend) + Railway (backend) | Fast deploy, auto-scaling |
| **Auth** | Wallet connect (Solana) + Email (optional) | Web3 native + traditional |

### 3.3 Helius API Usage

| API | Purpose | Endpoint |
|-----|---------|----------|
| **getTransactionsForAddress** | Core data source — full tx history with filters | POST RPC |
| **DAS API** | Token/NFT metadata, holder info | REST |
| **Webhooks** | Real-time alerts (Phase 2) | WebSocket |
| **LaserStream** | Live streaming for power users (Phase 2) | gRPC |
| **Enhanced Transactions** | Parsed, human-readable tx data | REST |

### 3.4 AI/LLM Integration

```
Input to Claude API:
{
  "system": "You are SolScope AI, an expert Solana on-chain analyst...",
  "context": {
    "analysis_type": "wallet_overview",
    "user_level": "beginner",
    "data": {
      "address": "7xKp...abc",
      "holder_distribution": { ... },
      "transaction_flows": { ... },
      "risk_indicators": { ... },
      "statistics": { ... }
    }
  },
  "user_query": "Jelaskan bubble map ini"
}

Output from Claude API:
{
  "explanation": "Wallet ini menunjukkan pola...",
  "risk_level": "HIGH",
  "risk_reasons": ["Konsentrasi tinggi", "Insider clustering"],
  "key_insights": [...],
  "suggested_questions": [
    "Siapa pemilik wallet terbesar?",
    "Kapan cluster ini pertama kali muncul?",
    "Apakah ada pola serupa di token lain?"
  ]
}
```

---

## 4. User Interface Design

### 4.1 Page Structure

```
/                     → Landing page (hero + demo)
/explore              → Instant Explorer (paste & analyze)
/explore/[address]    → Analysis result page
/dashboard            → Dashboard builder (Phase 2)
/chat                 → AI chat standalone (Phase 2)
```

### 4.2 Explore Page Layout

```
┌─ Header ──────────────────────────────────────────────┐
│  🔍 SolScope    [Search: paste address...]   [Login]  │
├───────────────────────────────────────────────────────┤
│                                                       │
│  ┌─ Main Analytics Area ──────────────────────────┐  │
│  │                                                 │  │
│  │  ┌─ Bubble Map ─────────┐ ┌─ AI Panel ──────┐ │  │
│  │  │                      │ │                   │ │  │
│  │  │   (D3 force graph)   │ │ "This wallet..." │ │  │
│  │  │                      │ │                   │ │  │
│  │  │   🔴  🟡 🟡          │ │ Risk: ⚠️ HIGH    │ │  │
│  │  │     🟢   🔵 🔵       │ │                   │ │  │
│  │  │                      │ │ Key insights:     │ │  │
│  │  └──────────────────────┘ │ • 38% in 1 wallet│ │  │
│  │                           │ • 2 clusters found│ │  │
│  │                           └───────────────────┘ │  │
│  │                                                 │  │
│  │  ┌─ Flow Diagram ──────┐ ┌─ Statistics ─────┐ │  │
│  │  │                      │ │ Total Tx: 1,247  │ │  │
│  │  │  (Sankey diagram)    │ │ Volume: $4.2M    │ │  │
│  │  │  source → dest       │ │ Unique: 89 addrs │ │  │
│  │  │                      │ │ First tx: Jan 24 │ │  │
│  │  └──────────────────────┘ └──────────────────┘ │  │
│  └─────────────────────────────────────────────────┘  │
│                                                       │
│  ┌─ Chat Panel ───────────────────────────────────┐  │
│  │  💬 "Apa artinya cluster kuning itu?"          │  │
│  │  ┌──────────────────────────────────────────┐  │  │
│  │  │ Ask anything about this analysis...  [→] │  │  │
│  │  └──────────────────────────────────────────┘  │  │
│  └─────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────┘
```

### 4.3 Component Hierarchy

```
App
├── Header (logo, search bar, auth)
├── ExplorerPage
│   ├── AddressInput (search bar + validation)
│   ├── AnalyticsGrid
│   │   ├── BubbleMapCard
│   │   │   ├── BubbleMapVisualization (D3.js)
│   │   │   └── AIExplainerPanel
│   │   ├── FlowDiagramCard
│   │   │   ├── SankeyVisualization (D3.js)
│   │   │   └── AIExplainerPanel
│   │   ├── StatisticsCard
│   │   └── RiskScoreCard
│   ├── ChatPanel
│   │   ├── MessageList
│   │   ├── SuggestedQuestions
│   │   └── ChatInput
│   └── ShareExportBar
└── Footer
```

---

## 5. Data Models

### 5.1 Analysis Request

```typescript
interface AnalysisRequest {
  address: string;            // Solana address (wallet or token mint)
  type: 'wallet' | 'token';   // Auto-detected
  timeRange?: {
    from: number;              // Unix timestamp
    to: number;
  };
  depth?: number;              // How many hops to trace (default: 2)
}
```

### 5.2 Analysis Result

```typescript
interface AnalysisResult {
  address: string;
  type: 'wallet' | 'token';
  timestamp: number;

  // Bubble Map Data
  holders: {
    address: string;
    balance: number;
    percentage: number;
    label?: string;            // "Binance Hot Wallet", "Dev Wallet"
    cluster?: string;          // Cluster ID if part of a group
  }[];

  // Clusters
  clusters: {
    id: string;
    wallets: string[];
    totalPercentage: number;
    fundingSource?: string;    // Common funding wallet
    label?: string;
  }[];

  // Transaction Flows
  flows: {
    from: string;
    to: string;
    amount: number;
    token: string;
    timestamp: number;
    type: 'transfer' | 'swap' | 'stake' | 'mint';
  }[];

  // Statistics
  stats: {
    totalTransactions: number;
    totalVolume: number;
    uniqueCounterparties: number;
    firstTransaction: number;
    lastTransaction: number;
    mostActiveDay: string;
    averageTxSize: number;
  };

  // Risk Assessment
  risk: {
    level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    score: number;             // 0-100
    factors: {
      name: string;
      severity: 'low' | 'medium' | 'high';
      description: string;
    }[];
  };

  // AI Explanation
  aiExplanation: {
    summary: string;
    insights: string[];
    riskNarrative: string;
    suggestedQuestions: string[];
    level: 'beginner' | 'intermediate' | 'advanced';
  };
}
```

### 5.3 Chat Message

```typescript
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  analysisContext?: string;    // Reference to current analysis
}
```

---

## 6. API Endpoints

### 6.1 Analysis API

```
POST /api/analyze
Body: { address: string, timeRange?: object, depth?: number }
Response: AnalysisResult

GET /api/analyze/:address
Response: AnalysisResult (cached if available)

POST /api/chat
Body: { message: string, analysisId: string, history: ChatMessage[] }
Response: { reply: string, suggestedQuestions: string[] }
```

### 6.2 Share API

```
POST /api/share
Body: { analysisId: string }
Response: { shareUrl: string, embedCode: string }

GET /api/share/:id
Response: AnalysisResult (public, read-only)
```

### 6.3 Export API

```
GET /api/export/:analysisId?format=png|pdf
Response: Binary file
```

---

## 7. Risk Scoring Algorithm

```
Risk Score (0-100) = weighted sum of:

├─ Holder Concentration (weight: 30%)
│  └─ Top 1 holder > 20% supply        → +30 points
│  └─ Top 10 holders > 50% supply      → +20 points
│  └─ Gini coefficient > 0.8           → +15 points
│
├─ Cluster Detection (weight: 25%)
│  └─ Clusters controlling > 15% supply → +25 points
│  └─ Common funding source detected    → +15 points
│  └─ Recent cluster formation (<7 days)→ +10 points
│
├─ Liquidity Analysis (weight: 20%)
│  └─ LP < $50K                         → +20 points
│  └─ LP locked? No                     → +15 points
│  └─ Single-sided LP > 80%            → +10 points
│
├─ Age & Activity (weight: 15%)
│  └─ Token age < 7 days               → +15 points
│  └─ Suspicious tx patterns           → +10 points
│  └─ Bot-like trading detected        → +10 points
│
└─ Social Signals (weight: 10%)
   └─ No website / social media        → +10 points
   └─ Copied metadata from known token → +10 points
   └─ Contract not verified            → +5 points

Thresholds:
  0-25:   LOW
  26-50:  MEDIUM
  51-75:  HIGH
  76-100: CRITICAL
```

---

## 8. Monetization

| Tier | Limits | Price |
|------|--------|-------|
| **Free** | 10 analyses/day, basic AI, no export | $0 |
| **Pro** | Unlimited analyses, full AI chat, export, alerts | $19/mo |
| **Team** | Everything + shared dashboards, API, custom branding | $49/mo |
| **x402** | Pay-per-analysis, no subscription | 0.01 USDC/query |
| **Enterprise API** | White-label, custom integration, SLA | Custom pricing |

---

## 9. Development Phases

### Phase 1: MVP (Week 1-3)
- [ ] Frontend: Landing page + Instant Explorer
- [ ] Frontend: Bubble map visualization (D3.js)
- [ ] Frontend: AI explanation panel
- [ ] Frontend: Basic chat interface
- [ ] Backend: Helius gTFA integration
- [ ] Backend: Holder clustering algorithm
- [ ] Backend: Risk scoring
- [ ] Backend: Claude API integration for explanations
- [ ] Deploy to Vercel + Railway

### Phase 2: Growth (Week 4-8)
- [ ] Dashboard builder (drag & drop)
- [ ] Flow diagram (Sankey) visualization
- [ ] Alerts & monitoring (Helius Webhooks)
- [ ] User accounts & saved analyses
- [ ] Share & export functionality
- [ ] Monetization integration (Stripe + x402)

### Phase 3: Scale (Week 9-16)
- [ ] API for developers
- [ ] Embed widgets
- [ ] AI Agent mode (autonomous monitoring + content)
- [ ] Multi-chain expansion
- [ ] Mobile responsive optimization
- [ ] Community features (shared dashboards, comments)

---

## 10. Success Metrics

| Metric | Target (3 months) |
|--------|-------------------|
| Monthly Active Users | 5,000 |
| Analyses per day | 1,000 |
| Chat messages per analysis | 3+ (engagement) |
| Pro conversion rate | 5% |
| Average session duration | 8+ minutes |
| Share rate | 15% of analyses shared |

---

## 11. Competitive Landscape

| Competitor | Strength | Weakness | Our Advantage |
|-----------|----------|----------|---------------|
| Bubblemaps | Visual, multi-chain | No AI explanation, view-only | AI explainer + interactive |
| Dune Analytics | Powerful, customizable | Requires SQL, slow | No-code, instant |
| Nansen | Labels, smart money | $1000+/mo, enterprise focus | Affordable, accessible |
| DEX Screener | Fast, popular | Trading focused only | Full analytics + AI |
| Arkham | Investigation tools | Complex UI, premium pricing | Simple, AI-guided |

---

## Appendix

### A. Helius API Pricing Consideration
- getTransactionsForAddress: 100 credits/request
- Developer plan needed minimum
- Cache strategy critical to manage costs

### B. Claude API Cost Estimation
- ~$0.003 per analysis explanation (sonnet)
- ~$0.001 per chat response
- At 1000 analyses/day = ~$3/day AI cost

### C. Key Dependencies
- Helius API key (Developer plan)
- Anthropic API key (Claude access)
- Vercel account (deployment)
- Upstash account (Redis)

<div align="center">

<img width="1903" height="837" alt="image" src="https://github.com/user-attachments/assets/81c69563-b45d-444e-80af-715eec08aa91" />


<br />
<br />

<p>
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript_5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Solidity_%5E0.8.20-363636?style=for-the-badge&logo=solidity&logoColor=white" alt="Solidity" />
  <img src="https://img.shields.io/badge/Web3_RainbowKit_%2B_wagmi-10B981?style=for-the-badge&logo=ethereum&logoColor=white" alt="Web3" />
</p>

<h1>🌊 Blue Carbon Registry &amp; MRV System</h1>

<p>
  <strong>An end-to-end digital Monitoring, Reporting, Verification (MRV), and tokenized trading operating system for coastal &amp; marine carbon ecosystems—spanning orbital telemetry, LiDAR biomass fusion, six-phase verification, ERC-20 credit issuance/retirement, and hybrid exchange settlement.</strong>
</p>

<p><a href="#-platform-overview"><img src="https://img.shields.io/badge/🌐_Platform_Overview-0B192C?style=for-the-badge" alt="Platform Overview" /></a><a href="#-key-features"><img src="https://img.shields.io/badge/✨_Features-0B192C?style=for-the-badge" alt="Features" /></a><a href="#%EF%B8%8F-technologies-used"><img src="https://img.shields.io/badge/🛠️_Technologies-0B192C?style=for-the-badge" alt="Technologies" /></a><a href="#-architecture-overview"><img src="https://img.shields.io/badge/🧠_Architecture-0B192C?style=for-the-badge" alt="Architecture" /></a><a href="#-project-directory-structure"><img src="https://img.shields.io/badge/📦_Structure-0B192C?style=for-the-badge" alt="Project Structure" /></a><a href="#%EF%B8%8F-installation--setup"><img src="https://img.shields.io/badge/⚙️_Setup-0B192C?style=for-the-badge" alt="Setup" /></a></p>

</div>

<br />

> **Blue Carbon Registry & MRV System** unifies coastal ecosystem monitoring (**Mangroves, Seagrass Meadows, Salt Marshes, and Kelp Forests**) with quantitative biomass modeling, automated multi-source auditing, immutable Solidity smart contracts, real-time Server-Sent Events (SSE) &amp; WebSocket telemetry, and transparent stakeholder benefit sharing—designed to operate out of the box in offline simulation mode or seamlessly connect to live external Earth Observation, blockchain RPC, database, and Gemini AI backends.

---

## 🌐 Platform Overview

**Repository:** [https://github.com/rudraprasad69/Blue-Carbon-Registry-MRV-System](https://github.com/rudraprasad69/Blue-Carbon-Registry-MRV-System)

### Core Operating Scope

| Domain | Verified Implementation |
| :--- | :--- |
| **Application Routes** | **13 UI Pages** across the Multi-Role Portal (`/`), Dark Slate Analytical Suites (`/dashboard/*`), Trading Floor (`/market`), Benchmarking (`/analytics`), Governance (`/admin`), REST Reference (`/api`), and Attribution Directory (`/footer`) |
| **REST & Streaming APIs** | **34 Route Handlers** in `app/api/` including 2-second **Server-Sent Events** (`/api/realtime/stream`) + standalone WebSocket server (`lib/websocket-server.ts` on port `3001`) |
| **Component Architecture** | **150 Component Files** (`93` domain components + `57` accessible Radix/shadcn UI primitives) |
| **Domain Engine (`lib/`)** | **50 Modular TypeScript Services** covering satellite/LiDAR MRV, ML forecasting, anomaly detection, exchange/AMM pools, oracles, spatial math, and binary exports |
| **Smart Contracts** | **3 Solidity `^0.8.20` Contracts** (`CarbonCredit.sol`, `CarbonCreditIssuer.sol`, `CarbonMarketplace.sol`) |
| **Target Standards** | **VCS (Verra VM0033)** · **Gold Standard** · **CDM** · **CAR** · **ICVCM CCP** · **Article 6** |

---

## ✨ Key Features

### 👥 Multi-Stakeholder Role Portals

- **Buyer Portal:** Live-priced `CreditExplorer`, sticky ecosystem/price/verification filtering, provenance badges (`VM0033`, `ICVCM CCP`, `Article 6`), viewport-responsive `PurchaseModal`, portfolio holdings, and downloadable retirement certificates.
- **Project Developer Portal:** Manage active coastal projects (`DeveloperProjects`), interactive Recharts MRV progress (`MrvMonitoring`), `FieldSites` tracking, and live verification readiness counters.
- **Local Community Portal:** Transparent ground-truth submission (`FieldDataCollection`), project participation views (`CommunityProjects`), and vested revenue-split visibility (`BenefitDistribution`).
- **Regulator & Verifier Portal:** Compliance reviews (`AuditRecords`), active violations triage (`ComplianceViolations`), regulatory submissions (`RegulatoryReports`), and tamper-evident audit trails.
- **System Administrator (`/admin`):** Role-Based Access Control (`admin`, `verifier`, `project_manager`, `viewer`), project registry oversight, system health metrics, and audit log inspection.

### 🛰️ Multi-Source MRV & Environmental Science

- **Satellite Optical & SAR Imagery Analysis:** Sentinel-1/2 NDVI, EVI, LAI, GCI, NDBI, NDMI, and SAR backscatter analysis with allometric biomass formulas and **0.47 organic carbon conversion**.
- **Drone LiDAR & Biome-Weighted Fusion:** 3D canopy height/density processing combined using **40% LiDAR + 30% NDVI² + 30% SAR** weighting scaled by biome factor (`1.2` tropical, `0.9` temperate, `0.6` boreal), plus Verra VM0033 net removal fields.
- **IoT & MQTT Sensor Streams:** Continuous coastal sensor aggregation (`dissolved_oxygen`, `temperature`, `salinity`, `water_quality`, `co2_flux`) with 5-second local `/api/mqtt/*` relay polling and 7 threshold alert checks.
- **Geospatial Verification (`PostGISService`):** Deterministic **Haversine great-circle proximity** queries and **ray-casting point-in-polygon boundary containment**.

### ✅ 6-Phase Verification Pipeline & Smart Contracts

- **Automated 6-Phase Orchestrator (`runCompleteVerificationPipeline`):**
  1. Satellite Imagery & Degradation Analysis
  2. IoT Sensor Aggregation & Freshness Scoring
  3. Multi-Source Anomaly Detection (`2σ–4σ` Z-score & isolation scoring across `fire`, `deforestation`, `flood`, `sensor_error`)
  4. Cross-Source Validation (7 satellite rules, 5 sensor rules, ≤7-day temporal alignment)
  5. Data Aggregation & Hard Readiness Gate (**`≥ 80%` readiness score & `0` blockers**) with granular 5-criterion remediation checklist
  6. Confidence-Discounted Issuance (`65%` Project Owner / `25%` Local Community / `10%` Conservation Fund with 12-month vesting)
- **Solidity Smart Contracts (`contracts/`):**
  - `CarbonCredit.sol`: Burnable ERC-20 (`BCC`, 18 decimals) with provenance metadata (`setCreditProvenance`), `onlyOwner` issuance, and permanent `retireCredits` burning.
  - `CarbonCreditIssuer.sol`: `onlyAdmin` verification gate enforcing a `70%` on-chain threshold, IPFS proof hashing, and strict annual anti-double-counting (`hasProjectIssuedCreditsThisYear`).
  - `CarbonMarketplace.sol`: On-chain `BUY`/`SELL` limit order book (30-day expiry, `nonReentrant` execution, 2% admin platform fee routing, matched seller order lookup).
- **Web3 Connectivity:** Integrated **RainbowKit**, **wagmi**, **viem**, and **ethers v6** across Mainnet, Sepolia, Polygon, Polygon Amoy, and Localhost (`31337`), paired with an automatic **Simulation Mode** fallback when wallets or RPCs are absent.

### 📈 Live Exchange, Real-Time Streams & Settlement

- **Dual Trading Architecture:** Price-sorted limit order book (`my-orders` active tracking & cancellation) plus constant-product AMM liquidity pools (`x · y = k` at `0.3%` swap fee across `pool_*_usdc`).
- **2-Second Real-Time Streaming:** Server-Sent Events (`/api/realtime/stream` + `/api/realtime/snapshot`) updating UI KPIs, credit pricing, oracles, and monitoring graphs live every 2 seconds, alongside a standalone WebSocket ticker (`ws://localhost:3001`) with exponential jitter backoff and stale-ticker alerts.
- **Oracles & Multi-Currency Payments:** Chainlink `AggregatorV3Interface` live reader (with ecosystem baseline quotes: Mangrove, Seagrass, Salt Marsh, Kelp), USDC/USDT/ETH slippage checks (`≤ 5%`), gas estimation, and INR conversion (`USD_TO_INR = 83`).

### 🤖 AI/ML Forecasting, Assistants & Binary Exports

- **Forecasting & Anomaly Suite:** `ARIMA`, `PROPHET`, and `LSTM` time-series predictions with confidence intervals & AIC/BIC diagnostics, RF/SVR/NN ensemble biomass estimator, OLS linear regression ($R^2$), and 12-period seasonal decomposition.
- **Dual Conversational Assistants:** Global floating `ChatWidget` (`/api/chat`) and TF cosine-similarity project RAG assistant (`lib/ai-project-assistant.ts`), automatically enhanced via `@google/generative-ai` when `GEMINI_API_KEY` is configured.
- **Cryptographic Document & Data Exports:** Zero-dependency encoders emitting downloadable CSV, JSON, **binary `%PDF-1.4` verification certificates**, and **multi-sheet OOXML `.xlsx` (`PK\x03\x04`) audit workbooks**.

### 🎨 Dual Institutional UI/UX Design Language

- **Mode A — "Coastal Institutional Ledger" (`/`, `/footer`):** Warm mineral parchment (`#F9F7F2`), Pelagic Navy, Burnt Amber Gold, pelagic marine gradients, `Plus Jakarta Sans` + `JetBrains Mono` typography, tabular numerals, and calm stationary interactions (zero distracting hover-zoom/bounce popups).
- **Mode B — Dark Slate & Emerald Suites (`/dashboard/*`, `/market`, `/analytics`, `/admin`, `/api`):** High-contrast dark slate analytical surfaces paired with luminous emerald visualizations, responsive grids, and unified **Back to Home** navigation.

---

## 🛠️ Technologies Used

### Frontend & UI Frameworks

<p align="left">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg" alt="Next.js" width="54" height="54" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" alt="React" width="54" height="54" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" alt="TypeScript" width="54" height="54" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg" alt="Tailwind CSS" width="54" height="54" />
</p>

- **Next.js 16.0.10 (App Router)** — Unified SSR/CSR routing, Turbopack builds, and 34 REST/SSE Route Handlers
- **React 19.2.0 & TypeScript 5** — Strict end-to-end typed UI and domain architecture (`ignoreBuildErrors: false`)
- **Tailwind CSS v4 + Radix UI / shadcn/ui** — 57 accessible WAI-ARIA primitives, `Recharts` visualizations, and `Lucide React` iconography

### Blockchain, Smart Contracts & Real-Time Streaming

<p align="left">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/solidity/solidity-original.svg" alt="Solidity" width="54" height="54" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg" alt="Node.js" width="54" height="54" />
</p>

- **Solidity `^0.8.20`** — `CarbonCredit.sol`, `CarbonCreditIssuer.sol`, and `CarbonMarketplace.sol`
- **ethers v6 · wagmi v2 · viem v2 · RainbowKit v2** — Multi-chain wallet connectivity and typed contract interaction
- **Server-Sent Events (`EventSource`) & `ws`** — Built-in 2s live snapshot streams + standalone WebSocket server on port `3001`

### AI, Spatial Math & Development Tooling

<p align="left">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg" alt="Git" width="54" height="54" />
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg" alt="GitHub" width="54" height="54" />
</p>

- **`@google/generative-ai` + Local Cosine-Similarity RAG** — Hybrid offline/cloud climate project intelligence
- **`node:test` + Native TypeScript Strip-Types (`tests/`)** — Automated deterministic MRV, pipeline, PostGIS, ML, and binary PDF/XLSX test suite
- **Git & GitHub** — Version control and synchronized repository hosting

---

## 🧠 Architecture Overview

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                   CLIENT LAYER (Next.js 16 App Router · React 19 · TS 5)             │
│  ┌───────────────────────────────────────┐  ┌─────────────────────────────────────┐  │
│  │ Coastal Ledger Shell (/, /footer)     │  │ Dark Slate Suites (/dashboard/*,    │  │
│  │ • Buyer / Developer / Community /     │  │ /market, /analytics, /admin, /api)  │  │
│  │   Regulator Portals + SiteFooter      │  │ • Recharts · OrderBook · Compliance │  │
│  │ • RainbowKit / wagmi Web3Provider     │  │ • Stablecoin Settlement · Live SSE  │  │
│  └──────────────────┬────────────────────┘  └──────────────────┬──────────────────┘  │
└─────────────────────┼──────────────────────────────────────────┼─────────────────────┘
                      │ REST + 2s SSE (/api/realtime/stream)     │ WS (ws://:3001)
                      ▼                                          ▼
┌───────────────────────────────────────────┐  ┌─────────────────────────────────────┐
│   NEXT.JS API LAYER (34 Route Handlers)   │  │ STANDALONE WS SERVER (ws, port 3001)│
│  /api/{realtime/*, search, chat, market/*,│  │ lib/websocket-server.ts             │
│   marketplace, ml/*, history/*, payment,  │  │ • Exponential backoff + Stale UI    │
│   compliance, admin/*, monitoring/*, mqtt}│  │ • Optional Redis Pub/Sub broadcast  │
└─────────────────────┬─────────────────────┘  └─────────────────┬───────────────────┘
                      └─────────────────────┬────────────────────┘
                                            ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                     DOMAIN SERVICE LAYER (50 Modules in lib/)                        │
│  • Multi-Source MRV (Sentinel, 40/30/30 LiDAR Fusion, 0.47 Carbon, IoT/MQTT)         │
│  • 6-Phase Verification Orchestrator (≥ 80% Gate, 65% / 25% / 10% Benefit Split)     │
│  • AI/ML (ARIMA/PROPHET/LSTM, OLS R², Anomaly Detection, Cosine RAG + Gemini)        │
│  • Hybrid Exchange (Order Book + 0.3% AMM Pools), Chainlink Oracles & PDF/XLSX Export│
│  • Env-Gated Storage Adapters (IPFS/Pinata · PostGIS REST · InfluxDB v2)             │
└──────────────────────────────────────────┬───────────────────────────────────────────┘
                                           ▼ ethers v6 / wagmi
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                  SMART CONTRACTS (^0.8.20 · contracts/)                              │
│  CarbonCredit.sol (BCC ERC-20) · CarbonCreditIssuer.sol · CarbonMarketplace.sol      │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### Architecture Principles

- **Zero-Regression Additive Design:** Every external service falls back gracefully to deterministic in-memory simulators when cloud keys are absent.
- **Strict Type Safety:** Verified zero-error compilation with `ignoreBuildErrors: false`.
- **Single-Port Real-Time Telemetry:** Native App Router SSE (`/api/realtime/stream`) streams live snapshots without requiring external daemon setup.
- **Env-Gated Enterprise Upgrades:** Live persistence, satellite APIs, Gemini LLM, and Chainlink feeds activate cleanly via environment variables.

---

## 📦 Project Directory Structure

```text
Blue-Carbon-Registry-MRV-System/
│
├── app/
│   ├── page.tsx                         # Main multi-stakeholder Coastal Ledger portal
│   ├── layout.tsx                       # Root layout (Plus Jakarta Sans, JetBrains Mono, Web3Provider, ChatWidget)
│   ├── globals.css                      # Coastal Institutional Ledger theme tokens & styles
│   ├── admin/page.tsx                   # RBAC Governance & Audit Administration
│   ├── analytics/page.tsx               # Multi-project benchmarking & trend forecasting
│   ├── api/page.tsx                     # Interactive REST API reference directory
│   ├── footer/page.tsx                  # Platform architecture directory & LinkedIn attribution
│   ├── market/page.tsx                  # Live carbon trading floor, ticker & analytics
│   ├── dashboard/
│   │   ├── page.tsx                     # 4-tab Market/Compare/Trends/Reports suite
│   │   ├── ai-insights/page.tsx         # AI/ML Biomass & vegetation health insights
│   │   ├── compliance/page.tsx          # Regulatory audit trail viewer
│   │   ├── marketplace/page.tsx         # Carbon credit order book & swap suite
│   │   ├── monitoring/page.tsx          # Live MRV sensor & satellite telemetry suite
│   │   ├── payments/page.tsx            # USDC/USDT/ETH stablecoin payment rails
│   │   └── satellite-imagery/page.tsx   # Sentinel-1/2 optical & SAR imagery viewer
│   └── api/                             # 34 Next.js REST & SSE Route Handlers
│       ├── realtime/{stream,snapshot}/  # 2s SSE live snapshot stream & JSON endpoint
│       ├── {market,marketplace,payment}/# Exchange orders, AMM pools & settlements
│       ├── {ml,history,comparison}/     # ML inference, 30/90/365d series & benchmarking
│       ├── {monitoring,mqtt}/           # Multi-source monitoring & local MQTT relay
│       └── {admin,compliance,export,chat,ai-assistant,search}/
│
├── components/
│   ├── ui/                              # 57 accessible shadcn/ui & Radix UI primitives
│   ├── site-footer.tsx                  # Reusable institutional footer (Designed by Rudra Prasad Barada)
│   ├── back-to-home-button.tsx          # Unified Back-to-Home navigation across sub-routes
│   ├── web3-provider.tsx                # RainbowKit + wagmi SSR-safe provider
│   └── *.tsx                            # 90+ role portals, Recharts viewers, market & Web3 widgets
│
├── contracts/
│   ├── CarbonCredit.sol                 # ERC-20 BCC token with provenance & burn retirement
│   ├── CarbonCreditIssuer.sol           # Admin verification controller & annual issuance lock
│   └── CarbonMarketplace.sol            # Reentrancy-guarded on-chain limit order book
│
├── hooks/
│   ├── useRealtimeStream.ts             # EventSource SSE consumer with 3s fallback polling
│   ├── useWebSocket.ts                  # WebSocket hook with exponential jitter backoff & stale state
│   ├── use-auto-refresh.ts              # Configurable refresh scheduler
│   ├── use-mobile.ts                    # Mobile viewport breakpoint detector (<768px)
│   └── use-toast.ts                     # Notification toast state manager
│
├── lib/                                 # 50 TypeScript MRV, ML, market, export & storage modules
├── tests/
│   ├── mrv-and-pipeline.test.ts         # 7 automated verification, math, ML & export tests
│   └── ts-loader.mjs                    # Node module resolver for native TS test execution
│
├── public/                              # Static brand logos & icons (logo.jpg, icon.svg)
├── next.config.mjs                      # Next.js config (ignoreBuildErrors: false, RainbowKit externals)
├── package.json                         # Scripts & dependencies (npm, pnpm & Node test runner)
├── pnpm-lock.yaml / package-lock.json   # Synchronized lockfiles
└── README.md                            # Project documentation
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/rudraprasad69/Blue-Carbon-Registry-MRV-System.git
```

### 2. Navigate to the project directory

```bash
cd Blue-Carbon-Registry-MRV-System
```

### 3. Install dependencies

```bash
npm install
# or
pnpm install
```

### 4. Configure optional environment variables (`.env.local`)

The platform runs **out of the box in simulation mode** with no keys required. Add any of the following variables to activate live external infrastructure:

```env
# Blockchain & Live Oracles
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=
CHAINLINK_RPC_URL=
CHAINLINK_MANGROVE_FEED=

# Live Satellite EO Telemetry
USE_LIVE_MRV=false
EARTH_ENGINE_ENDPOINT=
SENTINEL_HUB_TOKEN=

# Live AI Assistant (Gemini)
GEMINI_API_KEY=

# Live Storage Adapters
PINATA_JWT=
POSTGRES_REST_URL=
INFLUXDB_URL=
INFLUXDB_TOKEN=
INFLUXDB_ORG=
INFLUXDB_BUCKET=
```

### 5. Run development server, build, and automated tests

```bash
# Start Next.js development server
npm run dev

# TypeScript strict verification
npx tsc --noEmit

# Execute automated MRV, pipeline & binary export test suite (7/7 tests)
npm test

# Create optimized production build
npm run build
```

### 6. Open in browser

```text
http://localhost:3000
```

---

## ⚡ Performance & Verification Highlights

- **Strict TypeScript Build Hygiene:** Compiles cleanly with `typescript: { ignoreBuildErrors: false }` (`0` errors).
- **Automated Verification Suite (`npm test`):** Validates Sentinel `0.47` carbon conversion, `40/30/30` biome-weighted LiDAR fusion, 6-phase pipeline orchestration, PostGIS Haversine & ray-casting math, ARIMA/PROPHET/LSTM forecasts, `purgeOldData`, and valid `%PDF-1.4` / `.xlsx` binary headers.
- **Responsive Viewport Ergonomics:** Compact role selector & navigation drawer, viewport-clamped modals (`max-h-[calc(100vh-2rem)]`), and debounced global search (`300ms`).
- **Transparent Data Provenance:** Runtime streams explicitly label telemetry mode (`live-external` vs. `live-server-simulation`). *(Note: `contracts/*.sol` require Hardhat/Foundry and `@openzeppelin/contracts` installation prior to EVM compilation and testnet deployment.)*

---

## 👤 Author & Attribution

**Designed by [Rudra Prasad Barada](https://www.linkedin.com/in/rudra-prasad-barada/)**

- LinkedIn: [linkedin.com/in/rudra-prasad-barada](https://www.linkedin.com/in/rudra-prasad-barada/)
- GitHub: [github.com/rudraprasad69](https://github.com/rudraprasad69)

---

## 📝 License

This project is intended for release under the **MIT License**.

*(Action: Create a `LICENSE` file in the repository root and add the MIT License text if it does not already exist.)*

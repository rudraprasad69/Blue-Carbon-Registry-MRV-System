import Link from "next/link"
import { ArrowLeft, ShieldCheck, Satellite, Coins, Layers, FileCheck2, Linkedin, ArrowUpRight } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"

const pillars = [
  {
    icon: Satellite,
    title: "Multi-Source MRV Ingestion",
    description:
      "Sentinel-1/2 optical & radar indices (NDVI, EVI, SAR), LiDAR canopy biomass fusion (40/30/30 biome-weighted), and continuous IoT/MQTT coastal telemetry.",
  },
  {
    icon: ShieldCheck,
    title: "6-Phase Verification Pipeline",
    description:
      "Automated cross-source consistency checks, 2σ–4σ anomaly classification, and a deterministic ≥ 80% readiness gate prior to on-chain minting.",
  },
  {
    icon: Coins,
    title: "Exchange, Oracles & Settlement",
    description:
      "Hybrid limit order book and constant-product AMM liquidity pools paired with stablecoin settlement rails and transparent stakeholder benefit sharing.",
  },
  {
    icon: FileCheck2,
    title: "Auditability & Regulatory Alignment",
    description:
      "Tamper-evident audit trails and verifiable PDF & multi-sheet XLSX exports aligned with VCS VM0033, Gold Standard, CDM, CAR, and ICVCM CCP.",
  },
]

export default function FooterPage() {
  return (
    <div className="min-h-screen flex flex-col bcr-editorial-surface text-foreground">
      {/* Top Bar */}
      <header className="border-b border-slate-200/80 bg-[#FAF8F4]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-white p-0.5 shrink-0">
              <img src="/logo.jpg" alt="BlueCarbon Logo" className="h-9 w-9 object-contain rounded-md" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-base text-primary leading-tight truncate">BlueCarbon Registry &amp; MRV System</h1>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Platform Directory &amp; Design Attribution
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 bg-white text-sm font-medium text-primary hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Registry</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        <section className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-8 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-xs font-mono font-medium text-accent">
                <Layers className="w-3.5 h-3.5" />
                Enterprise Coastal Carbon Infrastructure
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
                Transparent Blue Carbon Provenance from Orbit to Retirement
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Unifying marine ecosystem monitoring across mangroves, seagrass meadows, salt marshes, and kelp forests
                with cryptographic verification, community revenue equity, and auditable carbon credit settlement.
              </p>
            </div>

            <a
              href="https://www.linkedin.com/in/rudra-prasad-barada/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Rudra Prasad Barada LinkedIn Profile"
              className="shrink-0 rounded-xl border border-slate-200 bg-[#FAF8F4] px-6 py-5 space-y-1.5 hover:border-primary/40 hover:bg-white transition-colors block"
            >
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Platform Design &amp; Architecture
              </p>
              <div className="flex items-center gap-2 text-lg font-bold text-primary">
                <Linkedin className="w-4 h-4 text-[#0A66C2] shrink-0" />
                <span>Designed by Rudra Prasad Barada</span>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
              <p className="text-xs font-mono text-muted-foreground">
                linkedin.com/in/rudra-prasad-barada &middot; Next.js 16 &middot; Solidity ^0.8.20
              </p>
            </a>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div
                key={pillar.title}
                className="rounded-xl border border-slate-200/90 bg-white/95 p-6 shadow-2xs space-y-2.5"
              >
                <div className="inline-flex p-2.5 rounded-lg bg-primary/[0.06] text-primary border border-primary/15">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-primary">{pillar.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{pillar.description}</p>
              </div>
            )
          })}
        </section>
      </main>

      <SiteFooter variant="light" />
    </div>
  )
}

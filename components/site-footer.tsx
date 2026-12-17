"use client"

import Link from "next/link"
import { ShieldCheck, Waves, Globe2, ArrowUpRight, Layers, Cpu, Linkedin } from "lucide-react"

interface SiteFooterProps {
  variant?: "light" | "dark"
}

const platformSuites = [
  { label: "Analytics Workspace", href: "/dashboard" },
  { label: "Environmental Monitoring", href: "/dashboard/monitoring" },
  { label: "Satellite & LiDAR Imagery", href: "/dashboard/satellite-imagery" },
  { label: "AI & Biomass Insights", href: "/dashboard/ai-insights" },
  { label: "Carbon Exchange", href: "/dashboard/marketplace" },
  { label: "Compliance & Audit Trail", href: "/dashboard/compliance" },
  { label: "Stablecoin Settlement", href: "/dashboard/payments" },
]

const registryLinks = [
  { label: "Multi-Role Portal", href: "/" },
  { label: "Live Trading Floor", href: "/market" },
  { label: "Project Benchmarking", href: "/analytics" },
  { label: "Governance & RBAC", href: "/admin" },
  { label: "REST API Directory", href: "/api" },
  { label: "Footer & Attribution", href: "/footer" },
]

const standardsBadges = ["VCS VM0033", "Gold Standard", "CDM", "CAR", "ICVCM CCP", "ERC-20 BCC"]

export function SiteFooter({ variant = "light" }: SiteFooterProps) {
  const isDark = variant === "dark"

  return (
    <footer
      className={
        isDark
          ? "w-full border-t border-slate-800 bg-slate-950/95 text-slate-200"
          : "w-full border-t border-slate-200/90 bg-[#FAF8F4]/95 text-foreground"
      }
    >
      <div className="w-full px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-slate-200/70 dark:border-slate-800">
          {/* Brand & Mission */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`shrink-0 rounded-lg overflow-hidden border p-0.5 ${
                  isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"
                }`}
              >
                <img src="/logo.jpg" alt="BlueCarbon MRV Registry" className="h-9 w-9 object-contain rounded-md" />
              </div>
              <div>
                <p className={`font-bold text-base tracking-tight ${isDark ? "text-white" : "text-primary"}`}>
                  BlueCarbon MRV Registry
                </p>
                <p className={`text-[11px] font-medium uppercase tracking-wider ${isDark ? "text-emerald-400" : "text-muted-foreground"}`}>
                  Coastal Carbon Ledger &amp; Verification System
                </p>
              </div>
            </div>

            <p className={`text-sm leading-relaxed max-w-md ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>
              End-to-end Monitoring, Reporting, and Verification infrastructure unifying orbital Sentinel telemetry,
              LiDAR canopy fusion, IoT water quality streams, automated six-phase auditing, and on-chain carbon credit
              issuance &amp; retirement.
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {standardsBadges.map((badge) => (
                <span
                  key={badge}
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium border ${
                    isDark
                      ? "bg-slate-900 border-slate-700 text-emerald-300"
                      : "bg-white border-slate-200/90 text-primary"
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Platform Modules */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className={`text-xs font-semibold uppercase tracking-widest ${isDark ? "text-slate-300" : "text-primary"}`}>
              Platform Suites
            </h3>
            <ul className="space-y-2">
              {platformSuites.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 text-sm transition-colors ${
                      isDark
                        ? "text-slate-400 hover:text-emerald-300"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Registry & Infrastructure */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className={`text-xs font-semibold uppercase tracking-widest ${isDark ? "text-slate-300" : "text-primary"}`}>
              Registry &amp; API
            </h3>
            <ul className="space-y-2">
              {registryLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 text-sm transition-colors ${
                      isDark
                        ? "text-slate-400 hover:text-emerald-300"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Target Ecosystems & Verification Gates */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className={`text-xs font-semibold uppercase tracking-widest ${isDark ? "text-slate-300" : "text-primary"}`}>
              Blue Carbon Scope
            </h3>
            <ul className={`space-y-2 text-sm ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>
              <li className="flex items-center gap-2">
                <Waves className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Mangrove Forests</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe2 className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Seagrass Meadows</span>
              </li>
              <li className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Salt Marshes</span>
              </li>
              <li className="flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Kelp Ecosystems</span>
              </li>
              <li className="flex items-center gap-2 pt-1 font-mono text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span>Gate: &ge; 80% MRV</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Attribution Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>
            <span>&copy; {new Date().getFullYear()} BlueCarbon Registry &amp; MRV System. All rights reserved.</span>
            <span className="hidden sm:inline">&middot;</span>
            <span>65% Project Owner / 25% Community / 10% Conservation Fund</span>
          </div>

          <a
            href="https://www.linkedin.com/in/rudra-prasad-barada/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Rudra Prasad Barada LinkedIn Profile"
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border font-medium transition-colors ${
              isDark
                ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 hover:border-emerald-500/50"
                : "bg-white border-slate-200/90 text-primary shadow-2xs hover:bg-slate-50 hover:border-primary/40"
            }`}
          >
            <Linkedin className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-[#0A66C2]"}`} />
            <span className={isDark ? "text-slate-400" : "text-muted-foreground"}>Designed by</span>
            <span className={`font-semibold underline-offset-2 hover:underline ${isDark ? "text-emerald-300" : "text-primary"}`}>
              Rudra Prasad Barada
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
          </a>
        </div>
      </div>
    </footer>
  )
}

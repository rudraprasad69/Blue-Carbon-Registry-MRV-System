"use client"

import Link from "next/link"
import { ArrowLeft, Home } from "lucide-react"

interface BackToHomeButtonProps {
  label?: string
  variant?: "dark" | "light"
}

export function BackToHomeButton({
  label = "Back to Home",
  variant = "dark",
}: BackToHomeButtonProps) {
  const isDark = variant === "dark"

  return (
    <Link
      href="/"
      className={
        isDark
          ? "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-slate-900/80 text-slate-100 hover:bg-slate-800 hover:border-emerald-400/60 text-xs font-medium transition-colors shrink-0"
          : "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-primary hover:bg-slate-50 text-xs font-medium transition-colors shrink-0"
      }
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <Home className="w-3.5 h-3.5 opacity-80" />
      <span>{label}</span>
    </Link>
  )
}

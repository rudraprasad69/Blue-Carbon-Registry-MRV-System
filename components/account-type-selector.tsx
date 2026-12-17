"use client"

import type React from "react"

import { TrendingUp, Hammer, Users, Shield, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccountTypeOption {
  id: "buyer" | "developer" | "community" | "regulator"
  label: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  color: string
}

interface AccountTypeSelectorProps {
  userRole: "buyer" | "developer" | "community" | "regulator"
  setUserRole: (role: "buyer" | "developer" | "community" | "regulator") => void
}

export function AccountTypeSelector({ userRole, setUserRole }: AccountTypeSelectorProps) {
  const accountTypes: AccountTypeOption[] = [
    {
      id: "buyer",
      label: "Buyer",
      icon: TrendingUp,
      description: "Explore and purchase carbon credits",
      color: "from-blue-500 to-cyan-500",
    },
    {
      id: "developer",
      label: "Developer",
      icon: Hammer,
      description: "Monitor projects and generate credits",
      color: "from-emerald-500 to-teal-500",
    },
    {
      id: "community",
      label: "Community",
      icon: Users,
      description: "Track benefits and local impact",
      color: "from-amber-500 to-orange-500",
    },
    {
      id: "regulator",
      label: "Regulator",
      icon: Shield,
      description: "Verify and audit the ecosystem",
      color: "from-purple-500 to-pink-500",
    },
  ]

  return (
    <div className="w-full">
      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Account Type</p>
      </div>

      <div className="flex flex-col gap-3">
        {accountTypes.map((type) => {
          const Icon = type.icon
          const isActive = userRole === type.id

          return (
            <button
              key={type.id}
              onClick={() => setUserRole(type.id)}
              className={cn(
                "group relative overflow-hidden rounded-xl border transition-colors duration-150",
                "px-3.5 py-2.5 text-left",
                isActive
                  ? "border-primary/80 bg-primary/[0.06] shadow-2xs"
                  : "border-slate-200/90 bg-white/80 hover:border-slate-300 hover:bg-white",
              )}
            >
              <div className="relative z-10 flex items-center gap-3">
                {/* Icon container */}
                <div
                  className={cn(
                    "shrink-0 p-2 rounded-lg transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-slate-100 text-slate-600 group-hover:bg-slate-200/70 group-hover:text-primary",
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Text content container */}
                <div className="flex-1 min-w-0">
                  <h3
                    className={cn(
                      "text-sm font-semibold transition-colors leading-tight",
                      isActive ? "text-primary" : "text-foreground",
                    )}
                  >
                    {type.label}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {type.description}
                  </p>
                </div>

                {isActive && (
                  <div className="shrink-0 p-1 bg-secondary/15 rounded-full border border-secondary/30">
                    <Check className="w-3.5 h-3.5 text-secondary" />
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

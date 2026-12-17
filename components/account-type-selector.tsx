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
      <div className="mb-2.5 flex items-center justify-between">
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Account Type</p>
      </div>

      <div className="flex flex-col gap-1.5">
        {accountTypes.map((type) => {
          const Icon = type.icon
          const isActive = userRole === type.id

          return (
            <button
              key={type.id}
              onClick={() => setUserRole(type.id)}
              title={type.description}
              className={cn(
                "group relative rounded-lg border transition-colors duration-150",
                "px-2.5 py-1.5 text-left flex items-center gap-2.5 w-full",
                isActive
                  ? "border-primary/80 bg-primary/[0.07] shadow-2xs"
                  : "border-slate-200/80 bg-white/85 hover:border-slate-300 hover:bg-white",
              )}
            >
              <div
                className={cn(
                  "shrink-0 p-1.5 rounded-md transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-slate-100 text-slate-600 group-hover:bg-slate-200/70 group-hover:text-primary",
                )}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>

              <span
                className={cn(
                  "text-xs font-semibold transition-colors flex-1",
                  isActive ? "text-primary" : "text-foreground",
                )}
              >
                {type.label}
              </span>

              {isActive && (
                <Check className="w-3.5 h-3.5 text-secondary shrink-0" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

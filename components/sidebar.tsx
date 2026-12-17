"use client"

import { TrendingUp, BarChart3, Users, Wallet, LineChart, FileText, Search, X } from "lucide-react"
import { AccountTypeSelector } from "./account-type-selector"

export type DashboardTab =
  | "marketplace"
  | "portfolio"
  | "developer"
  | "community"
  | "regulator"
  | "analytics"
  | "reporting"
  | "search"

interface SidebarProps {
  activeTab: DashboardTab
  setActiveTab: (tab: DashboardTab) => void
  userRole: "buyer" | "developer" | "community" | "regulator"
  setUserRole: (role: "buyer" | "developer" | "community" | "regulator") => void
  isMobile?: boolean
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export function Sidebar({
  activeTab,
  setActiveTab,
  userRole,
  setUserRole,
  isMobile = false,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const sharedSecondaryItems: { id: DashboardTab; label: string; icon: any; description: string }[] = [
    {
      id: "analytics",
      label: "Analytics",
      icon: LineChart,
      description: "Price & impact trends",
    },
    {
      id: "reporting",
      label: "Reporting",
      icon: FileText,
      description: "Exports & compliance",
    },
    {
      id: "search",
      label: "Discovery",
      icon: Search,
      description: "Filter blue carbon lots",
    },
  ]

  const buyerMenuItems: { id: DashboardTab; label: string; icon: any; description: string }[] = [
    {
      id: "marketplace",
      label: "Dashboard",
      icon: TrendingUp,
      description: "Browse & manage credits",
    },
    {
      id: "portfolio",
      label: "Portfolio",
      icon: Wallet,
      description: "Holdings & retirements",
    },
    ...sharedSecondaryItems,
  ]

  const developerMenuItems: { id: DashboardTab; label: string; icon: any; description: string }[] = [
    {
      id: "developer",
      label: "Dashboard",
      icon: BarChart3,
      description: "Monitor your projects",
    },
    ...sharedSecondaryItems,
  ]

  const communityMenuItems: { id: DashboardTab; label: string; icon: any; description: string }[] = [
    {
      id: "community",
      label: "Dashboard",
      icon: Users,
      description: "Community portal",
    },
    ...sharedSecondaryItems,
  ]

  const regulatorMenuItems: { id: DashboardTab; label: string; icon: any; description: string }[] = [
    {
      id: "regulator",
      label: "Dashboard",
      icon: BarChart3,
      description: "Verify & audit",
    },
    ...sharedSecondaryItems,
  ]

  const getMenuItems = () => {
    if (userRole === "buyer") return buyerMenuItems
    if (userRole === "developer") return developerMenuItems
    if (userRole === "community") return communityMenuItems
    if (userRole === "regulator") return regulatorMenuItems
    return []
  }

  const menuItems = getMenuItems()

  const handleTabSelect = (tab: DashboardTab) => {
    setActiveTab(tab)
    if (isMobile && onCloseMobile) onCloseMobile()
  }

  const handleRoleSelect = (role: "buyer" | "developer" | "community" | "regulator") => {
    setUserRole(role)
    if (isMobile && onCloseMobile) onCloseMobile()
  }

  if (isMobile && !mobileOpen) {
    return null
  }

  return (
    <>
      {isMobile && mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside className="fixed left-0 top-0 h-screen w-64 border-r border-white/40 bg-white/95 md:bg-white/40 backdrop-blur-2xl shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-40">
        {/* Header with Logo */}
        <div className="p-6 border-b border-white/20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <img src="/logo.jpg" alt="BlueCarbon Logo" className="h-12 w-12 object-contain" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">BlueCarbon</h1>
              <p className="text-xs text-muted-foreground">Registry</p>
            </div>
          </div>
          {isMobile && onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="px-4 py-4 border-b border-white/20">
          <AccountTypeSelector userRole={userRole} setUserRole={handleRoleSelect} />
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleTabSelect(item.id)}
                className={`w-full text-left p-3.5 rounded-lg transition-all duration-300 active:scale-[0.98] ${
                  isActive ? "bg-primary text-primary-foreground shadow-md" : "text-foreground hover:bg-muted hover:shadow-sm"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">{item.label}</p>
                    <p className={`text-xs ${isActive ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

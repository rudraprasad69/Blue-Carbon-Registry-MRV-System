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
          className="fixed inset-0 bg-black/45 backdrop-blur-xs z-[45] md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside className="fixed left-0 top-0 h-[100dvh] w-64 max-w-[85vw] border-r border-slate-200/80 bg-[#FBF9F5]/98 backdrop-blur-md shadow-[4px_0_24px_rgba(11,25,44,0.12)] flex flex-col z-50">
        {/* Header with Logo */}
        <div className="px-4 py-3.5 border-b border-slate-200/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="shrink-0 rounded-lg overflow-hidden border border-slate-200/80 bg-white p-0.5 shadow-2xs">
              <img src="/logo.jpg" alt="BlueCarbon Logo" className="h-9 w-9 object-contain rounded-md" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-primary leading-tight">BlueCarbon</h1>
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">MRV Registry</p>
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

        <div className="px-3.5 py-3 border-b border-slate-200/70 shrink-0">
          <AccountTypeSelector userRole={userRole} setUserRole={handleRoleSelect} />
        </div>

        <nav className="flex-1 min-h-0 p-3 pb-20 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleTabSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors duration-150 ${
                  isActive ? "bg-primary text-primary-foreground shadow-xs" : "text-foreground hover:bg-slate-200/55"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm leading-tight">{item.label}</p>
                    <p className={`text-[11px] truncate ${isActive ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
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

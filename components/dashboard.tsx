"use client"

import { useState, useEffect } from "react"
import { Menu } from "lucide-react"
import { Sidebar, type DashboardTab } from "./sidebar"
import { MarketplaceHeader } from "./marketplace-header"
import { CreditExplorer } from "./credit-explorer"
import { Portfolio } from "./portfolio"
import { DeveloperDashboard } from "./developer-dashboard"
import { CommunityDashboard } from "./community-dashboard"
import { WalletConnection } from "./wallet-connection"
import { RegulatorDashboard } from "./regulator-dashboard"
import { AnalyticsDashboard } from "./analytics-dashboard"
import { ReportingDashboard } from "./reporting-dashboard"
import { SearchDiscovery } from "./search-discovery"
import { RefreshIndicator } from "./refresh-indicator"
import { useAutoRefresh } from "@/hooks/use-auto-refresh"
import { useRealtimeStream } from "@/hooks/useRealtimeStream"
import { useIsMobile } from "@/hooks/use-mobile"
import { SiteFooter } from "./site-footer"

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("marketplace")
  const [walletConnected, setWalletConnected] = useState(false)
  const [userAddress, setUserAddress] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<"buyer" | "developer" | "community" | "regulator">("buyer")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isMobile = useIsMobile()

  useEffect(() => {
    if (userRole === "buyer") {
      setActiveTab("marketplace")
    } else if (userRole === "developer") {
      setActiveTab("developer")
    } else if (userRole === "community") {
      setActiveTab("community")
    } else if (userRole === "regulator") {
      setActiveTab("regulator")
    }
  }, [userRole])

  const handleBackToAccountType = () => {
    // The sidebar AccountTypeSelector allows clicking a different role
    setUserRole("buyer")
  }

  const { lastRefresh, isRefreshing, manualRefresh } = useAutoRefresh({
    interval: 5 * 1000, // Fallback tick every 5 seconds
    enabled: true,
  })
  const realtime = useRealtimeStream()

  return (
    <div className="flex min-h-screen bcr-editorial-surface relative overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={setUserRole}
        isMobile={isMobile}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content */}
      <div className={`flex-1 min-w-0 flex flex-col min-h-screen transition-all ${isMobile ? "ml-0" : "ml-64"}`}>
        {/* Mobile Nav Bar */}
        {isMobile && (
          <div className="px-4 py-3 bg-white/80 backdrop-blur border-b border-border flex items-center justify-between sticky top-0 z-30">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg border border-border hover:bg-muted flex items-center gap-2 text-sm font-medium"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
              <span>Menu</span>
            </button>
            <span className="font-bold text-sm text-primary">BlueCarbon Registry</span>
          </div>
        )}
        {/* Header */}
        <MarketplaceHeader
          walletConnected={walletConnected}
          userAddress={userAddress}
          onWalletConnect={setWalletConnected}
          onAddressChange={setUserAddress}
        />

        {/* Refresh Indicator */}
        <div className="px-4 sm:px-6 pt-2.5 pb-2 bg-background/90 border-b border-border">
          <RefreshIndicator
            lastRefresh={realtime.lastUpdated || lastRefresh}
            isRefreshing={isRefreshing}
            onRefresh={() => {
              manualRefresh()
              void realtime.refresh()
            }}
            isLive={realtime.isConnected}
            dataMode={realtime.snapshot?.dataMode}
          />
        </div>

        {/* Content Area */}
        <main className="w-full px-4 sm:px-6 py-4 sm:py-5 flex-1">
          {!walletConnected && userRole === "buyer" && (
            <div className="mb-5">
              <WalletConnection
                onConnect={(address) => {
                  setWalletConnected(true)
                  setUserAddress(address)
                }}
                onBack={() => {
                  setActiveTab("marketplace")
                }}
              />
            </div>
          )}

          {userRole === "buyer" && activeTab === "marketplace" && <CreditExplorer walletConnected={walletConnected} />}
          {userRole === "buyer" && activeTab === "portfolio" && <Portfolio userAddress={userAddress} />}
          {userRole === "developer" && activeTab === "developer" && (
            <DeveloperDashboard onBack={handleBackToAccountType} />
          )}
          {userRole === "community" && activeTab === "community" && (
            <CommunityDashboard onBack={handleBackToAccountType} />
          )}
          {userRole === "regulator" && activeTab === "regulator" && (
            <RegulatorDashboard onBack={handleBackToAccountType} />
          )}
          {activeTab === "analytics" && <AnalyticsDashboard />}
          {activeTab === "reporting" && <ReportingDashboard />}
          {activeTab === "search" && <SearchDiscovery />}
        </main>

        <SiteFooter variant="light" />
      </div>
    </div>
  )
}

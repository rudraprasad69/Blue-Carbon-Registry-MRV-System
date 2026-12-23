"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Search, User, Loader2, File, Layout, Hexagon, Zap, ArrowRight, Database } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NotificationsPanel } from "./notifications-panel"

interface MarketplaceHeaderProps {
  walletConnected: boolean
  userAddress: string | null
  onWalletConnect: (connected: boolean) => void
  onAddressChange: (address: string | null) => void
}

export function MarketplaceHeader({ walletConnected, userAddress, onWalletConnect }: MarketplaceHeaderProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<{category: string, items: any[]}[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  // Close dropdown if clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Debounced API fetch
  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setResults([])
      setIsDropdownOpen(false)
      return
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true)
      setIsDropdownOpen(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`)
        const data = await res.json()
        setResults(data.results || [])
      } catch (err) {
        console.error(err)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [searchQuery])

  const getCategoryIcon = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "projects": return <Hexagon className="w-4 h-4 text-emerald-600" />
      case "pages": return <Layout className="w-4 h-4 text-blue-600" />
      case "assets": return <Database className="w-4 h-4 text-purple-600" />
      case "actions": return <Zap className="w-4 h-4 text-amber-600" />
      default: return <File className="w-4 h-4 text-slate-500" />
    }
  }

  return (
    <header className="border-b border-slate-200/80 bg-[#FAF8F4]/90 backdrop-blur-md md:sticky md:top-0 z-20 shadow-[0_1px_8px_rgba(11,25,44,0.03)]">
      <div className="px-4 sm:px-6 py-3 sm:py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
        {/* Predictive Search Area */}
        <div className="w-full sm:w-auto sm:flex-1 sm:max-w-lg min-w-0 relative order-2 sm:order-1" ref={searchRef}>
          <div className="relative group">
            {isSearching ? (
              <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary animate-spin" />
            ) : (
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-secondary transition-colors duration-150" />
            )}

            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (searchQuery.length > 0) setIsDropdownOpen(true)
              }}
              placeholder="Search projects, carbon credits..."
              className="pl-11 h-10 w-full rounded-full bg-white/90 border border-slate-200/90 focus:bg-white focus:ring-2 focus:ring-secondary/30 focus:border-secondary/60 transition-colors duration-150 shadow-2xs"
            />
          </div>

          {/* Predictive Dropdown Wrapper */}
          {isDropdownOpen && (
            <div className="absolute top-12 left-0 w-full bg-white border border-slate-200/90 rounded-2xl shadow-[0_12px_32px_rgba(11,25,44,0.10)] overflow-hidden animate-fade-in z-50">
              {results.length === 0 && !isSearching && (
                <div className="p-4 text-center text-sm text-slate-500">No results found for "{searchQuery}"</div>
              )}
              
              <div className="max-h-[400px] overflow-y-auto p-2">
                {results.map((group) => (
                  <div key={group.category} className="mb-2">
                    <div className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400 mt-2 mb-1 flex items-center gap-2">
                      {group.category}
                    </div>
                    <ul className="space-y-1">
                      {group.items.map((item) => (
                        <li key={item.id}>
                          <button 
                            className="w-full text-left px-3 py-2 rounded-xl flex items-start gap-3 hover:bg-slate-100 transition-colors group"
                            onClick={() => {
                              setIsDropdownOpen(false)
                              setSearchQuery("")
                              if (item.url) router.push(item.url)
                            }}
                          >
                            <div className="mt-0.5 p-1.5 rounded-lg bg-slate-50 border border-slate-100 shadow-sm">
                              {getCategoryIcon(group.category)}
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm font-semibold text-slate-800 group-hover:text-primary transition-colors">{item.title}</h4>
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{item.description}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-150 mt-2" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center justify-end gap-2 sm:gap-4 ml-auto sm:ml-6 order-1 sm:order-2 flex-shrink-0">
          <NotificationsPanel />

          <div className="hidden sm:block h-6 w-px bg-slate-300/60 mx-1 flex-shrink-0" /> {/* Divider */}

          {walletConnected ? (
            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary/[0.06] border border-primary/20 shadow-2xs cursor-default">
              <span className="inline-flex rounded-full h-2 w-2 bg-emerald-600 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-mono font-medium tracking-wide text-primary whitespace-nowrap">
                {userAddress?.slice(0, 6)}...{userAddress?.slice(-4)}
              </span>
            </div>
          ) : (
            <Button
              onClick={() => onWalletConnect(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs sm:text-sm px-3.5 sm:px-5 h-9 sm:h-10 rounded-full shadow-xs transition-colors duration-150 whitespace-nowrap"
            >
              Connect Wallet
            </Button>
          )}

          <button className="p-2 hover:bg-slate-200/70 rounded-full border border-transparent hover:border-slate-300/60 transition-colors duration-150 group">
            <User className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
          </button>
        </div>
      </div>
    </header>
  )
}

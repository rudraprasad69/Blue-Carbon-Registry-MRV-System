// app/dashboard/marketplace/page.tsx

import TradingDashboard from '@/components/trading-dashboard';
import { BackToHomeButton } from '@/components/back-to-home-button';

const MarketplacePage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-900 to-slate-900 text-slate-100"><div className="container mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold mb-1">Carbon Credit Marketplace</h1>
          <p className="text-emerald-200/80 text-sm">
            Trade carbon credits on our decentralized exchange.
          </p>
        </div>
        <BackToHomeButton />
      </div>
      <TradingDashboard />
    </div>
    </div>
  );
};

export default MarketplacePage;

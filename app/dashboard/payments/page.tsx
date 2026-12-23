// app/dashboard/payments/page.tsx

import StablecoinPayment from '@/components/stablecoin-payment';
import { BackToHomeButton } from '@/components/back-to-home-button';

const PaymentsPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-900 to-slate-900 text-slate-100"><div className="container mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold mb-1">Payments & Settlements</h1>
          <p className="text-emerald-200/80 text-sm">
            Make and manage payments using stablecoins.
          </p>
        </div>
        <BackToHomeButton />
      </div>
      <div className="max-w-md mx-auto">
        <StablecoinPayment />
      </div>
    </div>
    </div>
  );
};

export default PaymentsPage;

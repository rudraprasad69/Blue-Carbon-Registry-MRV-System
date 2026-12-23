// app/dashboard/compliance/page.tsx

import AuditTrailViewer from '@/components/audit-trail-viewer';
import { BackToHomeButton } from '@/components/back-to-home-button';

const CompliancePage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-900 to-slate-900 text-slate-100"><div className="container mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold mb-1">Compliance & Auditing</h1>
          <p className="text-emerald-200/80 text-sm">
            Review all system and user activities for compliance and auditing purposes.
          </p>
        </div>
        <BackToHomeButton />
      </div>
      <AuditTrailViewer />
    </div>
    </div>
  );
};

export default CompliancePage;

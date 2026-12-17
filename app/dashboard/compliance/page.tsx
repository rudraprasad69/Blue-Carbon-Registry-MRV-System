// app/dashboard/compliance/page.tsx

import AuditTrailViewer from '@/components/audit-trail-viewer';

const CompliancePage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-900 to-slate-900 text-slate-100"><div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Compliance & Auditing</h1>
      <p className="mb-6 text-gray-600">
        Review all system and user activities for compliance and auditing purposes.
      </p>
      <AuditTrailViewer />
    </div>
    </div>
  );
};

export default CompliancePage;

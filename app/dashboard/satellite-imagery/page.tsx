// app/dashboard/satellite-imagery/page.tsx

import SatelliteImageryViewer from '@/components/satellite-imagery-viewer';

const SatelliteImageryPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-900 to-slate-900 text-slate-100"><div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Advanced Monitoring: Satellite Imagery</h1>
      <SatelliteImageryViewer />
    </div>
    </div>
  );
};

export default SatelliteImageryPage;

// app/(dashboard)/dashboard/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import PatientDashboard from '@/components/dashboard/PatientDashboard';
import DoctorDashboard from '@/components/dashboard/DoctorDashboard';
// Import other role dashboards...
// import AdminDashboard from '@/components/dashboards/AdminDashboard';
// import LabDashboard from '@/components/dashboards/LabDashboard';
// import ResearcherDashboard from '@/components/dashboards/ResearcherDashboard';
// import InsuranceDashboard from '@/components/dashboards/InsuranceDashboard';
// import DiagnosticDashboard from '@/components/dashboards/DiagnosticDashboard';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return (
      <div>
        <Skeleton className="w-1/3 h-8 mb-6" />
        <Skeleton className="w-full h-64" />
      </div>
    );
  }

  // Render the correct dashboard component based on user role
  switch (user.role) {
    case 'patient':
      return <PatientDashboard user={user} />;
    case 'doctor':
      return <DoctorDashboard user={user} />;
    // case 'lab':
    //   return <LabDashboard user={user} />;
    // case 'diagnostic':
    //   return <DiagnosticDashboard user={user} />;
    // case 'insurance':
    //   return <InsuranceDashboard user={user} />;
    // case 'researcher':
    //   return <ResearcherDashboard user={user} />;
    // case 'admin':
    //   return <AdminDashboard user={user} />;
    default:
      // Fallback for roles you haven't built a dashboard for yet
      return <DoctorDashboard user={user} />;
      // return <div>Welcome, {user.role}. Your dashboard is coming soon.</div>;
  }
}


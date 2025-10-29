// components/dashboards/PatientDashboard.tsx
'use client';

import { User } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PatientDashboardProps {
  user: User;
}

export default function PatientDashboard({ user }: PatientDashboardProps) {
  // In a real app, you would fetch EHR data here to show summaries
  // const { data: ehr, isLoading } = useSWR(`/ehr/${user.patientId}`, api.get);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">
        Welcome, {user.email.split('@')[0]}
      </h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>My Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><strong>Patient ID:</strong> {user.patientId}</p>
            <p><strong>Fabric ID:</strong></p>
            <Badge variant="outline" className="text-xs font-mono break-all">
              {user.fabricId}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Add <Button> components linking to other pages */}
            <p>Links to My EHR, Access, etc.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Consents</CardTitle>
          </CardHeader>
          <CardContent>
            {/* {isLoading && <p>Loading...</p>}
            {ehr && <p>{ehr.ResearchConsents.length} active consents</p>} */}
            <p>You have 0 active consents.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
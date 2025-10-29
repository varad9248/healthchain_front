// app/(dashboard)/patient/[patientID]/page.tsx
'use client';

import api from '@/lib/api';
import { EHR } from '@/types';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { useParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useAuthStore } from '@/store/authStore';

// Import all our forms and conditional components
import { AddMedicalRecordForm } from '@/components/forms/AddMedicalRecordForm';
import { AddLabResultForm } from '@/components/forms/AddLabResultsForm';
import { AddDiagnosticReportForm } from '@/components/forms/AddDiagnosticResultForm';
import { InsuranceClaimManager } from '@/components/dashboard/patient/InsuranceClaimManager';
import { DownloadButton } from '@/components/shared/DownloadButton'; // Re-using our download button

// Re-using the RecordList component from my-ehr page
function RecordList({ title, records }: { title: string; records: any[] }) {
  if (!records || records.length === 0) {
    return <CardContent><p className="text-sm text-muted-foreground">No {title} found.</p></CardContent>;
  }
  return (
    <CardContent className="space-y-4">
      {records.map((record, index) => (
        <Card key={index} className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg">{record.Diagnosis || record.TestName || record.ReportType}</CardTitle>
            <CardDescription>{new Date(record.Timestamp).toLocaleString()}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {record.NotesRef && (
              <DownloadButton fileRef={record.NotesRef} originalName={`Notes_${record.NotesRef.substring(0, 8)}.pdf`} />
            )}
            {/* ... other fields ... */}
          </CardContent>
        </Card>
      ))}
    </CardContent>
  );
}


export default function PatientDetailPage() {
  const params = useParams();
  const patientID = params.patientID as string;
  const user = useAuthStore((state) => state.user);

  const [ehr, setEhr] = useState<EHR | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEHR = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(`/ehr/${patientID}`);
      setEhr(response.data);
    } catch (error: any) {
      toast.error('Failed to fetch patient EHR', { description: error.response?.data?.message });
      setEhr(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (patientID) fetchEHR();
  }, [patientID]);

  const handleRecordAdded = () => {
    toast.success('Record added successfully. Refreshing data...');
    fetchEHR();
  };

  if (isLoading) { /* ... Skeleton ... */ }
  if (!ehr) {
    return <p>Could not load patient data. You may not have access.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{ehr.Name}'s Record</h1>
          <p className="text-muted-foreground">Patient ID: {ehr.ID}</p>
        </div>
        
        {/* CONDITIONAL ACTION BUTTONS */}
        <div className="flex gap-2">
          {user?.role === 'doctor' && (
            <AddMedicalRecordForm patientId={ehr.ID} onRecordAdded={handleRecordAdded} />
          )}
          {user?.role === 'lab' && (
            <AddLabResultForm patientId={ehr.ID} onRecordAdded={handleRecordAdded} />
          )}
          {user?.role === 'diagnostic' && (
            <AddDiagnosticReportForm patientId={ehr.ID} onRecordAdded={handleRecordAdded} />
          )}
        </div>
      </div>
      
      {/* CONDITIONAL INSURANCE MANAGER */}
      {user?.role === 'insurance' && (
        <InsuranceClaimManager ehr={ehr} patientId={ehr.ID} onUpdate={fetchEHR} />
      )}

      {/* EHR Details Accordion */}
      <Accordion type="multiple" defaultValue={['medical-history']} className="w-full">
        <AccordionItem value="medical-history">
          <AccordionTrigger className="text-xl font-semibold">Medical History</AccordionTrigger>
          <AccordionContent>
            <RecordList title="Medical History" records={ehr.MedicalHistory} />
          </AccordionContent>
        </AccordionItem>
        {/* ... Other AccordionItems for Labs, Reports, etc. ... */}
      </Accordion>
    </div>
  );
}
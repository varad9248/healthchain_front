// app/(dashboard)/my-ehr/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { EHR } from '@/types';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { DownloadButton } from '@/components/shared/DownloadButton';

// Helper component to render a list of records
function RecordList({ title, records }: { title: string; records: any[] }) {
  if (!records || records.length === 0) {
    return (
      <CardContent>
        <p className="text-sm text-muted-foreground">No {title} found.</p>
      </CardContent>
    );
  }

  return (
    <CardContent className="space-y-4">
      {records.map((record, index) => (
        <Card key={index} className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg">
              {record.Diagnosis || record.TestName || record.ReportType || record.ClaimID}
            </CardTitle>
            <CardDescription>
              {new Date(record.Timestamp).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {/* Dynamically show fields */}
            {record.Prescription && <p><strong>Prescription:</strong> {record.Prescription}</p>}
            {record.Value && <p><strong>Value:</strong> {record.Value} {record.Unit}</p>}
            {record.Amount && <p><strong>Amount:</strong> ${record.Amount}</p>}
            {record.Status && <p><strong>Status:</strong> <Badge>{record.Status}</Badge></p>}

            {/* Handle File Downloads */}
            {record.NotesRef && (
              <DownloadButton
                fileRef={record.NotesRef}
                originalName={`Notes_${record.NotesRef.substring(0, 8)}.pdf`}
              />
            )}
            {record.DocHashes && record.DocHashes.length > 0 && (
              <div className="space-y-2 pt-2">
                <strong>Attached Documents:</strong>
                {record.DocHashes.map((hash: string, i: number) => (
                  <DownloadButton
                    key={i}
                    fileRef={hash}
                    originalName={`Doc_${i + 1}_${hash.substring(0, 8)}`}
                    className="block"
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </CardContent>
  );
}

export default function MyEHRPage() {
  const patientId = useAuthStore((state) => state.user?.patientId);
  const [ehr, setEhr] = useState<EHR | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!patientId) {
      toast.error('No Patient ID found for your account.');
      setIsLoading(false);
      return;
    }

    async function fetchEHR() {
      try {
        setIsLoading(true);
        const response = await api.get(`/ehr/${patientId}`);
        setEhr(response.data);
      } catch (error: any) {
        toast.error('Failed to fetch EHR data', {
          description: error.response?.data?.message || error.message,
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchEHR();
  }, [patientId]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!ehr) {
    return <p>No EHR data found.</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Electronic Health Record</h1>

      <Card>
        <CardHeader>
          <CardTitle>{ehr.Name}</CardTitle>
          <CardDescription>Patient ID: {ehr.ID} | DOB: {ehr.DOB}</CardDescription>
        </CardHeader>
      </Card>

      <Accordion type="multiple" defaultValue={['medical-history']} className="w-full">
        <AccordionItem value="medical-history">
          <AccordionTrigger className="text-xl font-semibold">Medical History</AccordionTrigger>
          <AccordionContent>
            <RecordList title="Medical History" records={ehr.MedicalHistory} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="lab-results">
          <AccordionTrigger className="text-xl font-semibold">Lab Results</AccordionTrigger>
          <AccordionContent>
            <RecordList title="Lab Results" records={ehr.LabResults} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="diagnostic-reports">
          <AccordionTrigger className="text-xl font-semibold">Diagnostic Reports</AccordionTrigger>
          <AccordionContent>
            <RecordList title="Diagnostic Reports" records={ehr.DiagnosticReports} />
          </AccordionContent>
        </AccordionItem>
        
        <AccordionItem value="insurance-claims">
          <AccordionTrigger className="text-xl font-semibold">Insurance Claims</AccordionTrigger>
          <AccordionContent>
            <RecordList title="Insurance Claims" records={ehr.InsuranceClaims} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
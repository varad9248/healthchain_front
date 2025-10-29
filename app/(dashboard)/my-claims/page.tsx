// app/(dashboard)/my-claims/page.tsx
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
import { Badge } from '@/components/ui/badge';
import { SubmitClaimForm } from '@/components/forms/SubmitClaimForm'; 

export default function MyClaimsPage() {
  const patientId = useAuthStore((state) => state.user?.patientId);
  const [claims, setClaims] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClaims = async () => {
    if (!patientId) {
      toast.error('No Patient ID found');
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const response = await api.get(`/ehr/${patientId}`);
      const ehr: EHR = response.data;
      setClaims(ehr.InsuranceClaims || []);
    } catch (error: any) {
      toast.error('Failed to fetch claims', {
        description: error.response?.data?.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [patientId]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <h1 className="text-3xl font-bold">My Insurance Claims</h1>
        <SubmitClaimForm
          patientId={patientId!}
          onClaimSubmitted={fetchClaims}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Submitted Claims</CardTitle>
          <CardDescription>
            Here is the history of your insurance claims.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          )}
          {!isLoading && claims.length === 0 && (
            <p className="text-sm text-muted-foreground">No claims found.</p>
          )}
          {!isLoading && (
            <div className="space-y-4">
              {claims.map((claim) => (
                <Card key={claim.ClaimID} className="bg-muted/50">
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center text-lg">
                      <span>{claim.ClaimID}</span>
                      <Badge variant={claim.Status === 'Approved' ? 'default' : 'secondary'}>
                        {claim.Status}
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      Submitted: {new Date(claim.Timestamp).toLocaleString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p><strong>Amount:</strong> ${claim.Amount.toFixed(2)}</p>
                    <p>
                      <strong>Documents:</strong> {claim.DocumentHashes?.length || 0}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
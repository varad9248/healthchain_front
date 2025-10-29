// components/dashboards/patient/InsuranceClaimManager.tsx
'use client';

import { EHR } from '@/types';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { DownloadButton } from '@/components/shared/DownloadButton';

interface InsuranceClaimManagerProps {
  ehr: EHR;
  patientId: string;
  onUpdate: () => void; // Callback to refresh EHR
}

// Internal component for the "Update Status" modal
function UpdateStatusModal({ claim, patientId, onUpdate }: any) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(claim.Status);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await api.put(`/insurance/${patientId}/claims/${claim.ClaimID}/status`, {
        status,
        notes,
      });
      toast.success('Claim Status Updated');
      onUpdate();
      setOpen(false);
    } catch (error: any) {
      toast.error('Failed to Update Status', { description: error.response?.data?.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Update Status</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Update Status for {claim.ClaimID}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Input id="status" value={status} onChange={(e) => setStatus(e.target.value)} placeholder="e.g., Approved, Rejected" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes" />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function InsuranceClaimManager({ ehr, patientId, onUpdate }: InsuranceClaimManagerProps) {
  const claims = ehr.InsuranceClaims || [];

  const handleVerify = async (claimID: string, documentHash: string, verified: boolean) => {
    try {
      await api.put(`/insurance/${patientId}/claims/${claimID}/verify`, {
        documentHash,
        verified,
        verificationNotes: verified ? 'Document verified' : 'Document rejected',
      });
      toast.success(`Document ${verified ? 'Verified' : 'Rejected'}`);
      onUpdate(); // Refresh the EHR data
    } catch (error: any) {
      toast.error('Verification Failed', { description: error.response?.data?.message });
    }
  };

  if (claims.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Insurance Claims</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No insurance claims found for this patient.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Insurance Claim Management</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {claims.map((claim) => (
          <Card key={claim.ClaimID} className="bg-muted/50">
            <CardHeader>
              <CardTitle className="flex justify-between items-center text-lg">
                <span>{claim.ClaimID} (${claim.Amount})</span>
                <Badge>{claim.Status}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <strong>Documents:</strong>
              <div className="space-y-2 mt-2">
                {claim.DocHashes.map((hash: string, i: number) => (
                  <div key={i} className="flex items-center justify-between p-2 border rounded-md">
                    <DownloadButton fileRef={hash} originalName={`Doc_${i + 1}`} />
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleVerify(claim.ClaimID, hash, true)}>Verify</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleVerify(claim.ClaimID, hash, false)}>Reject</Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <UpdateStatusModal claim={claim} patientId={patientId} onUpdate={onUpdate} />
              </div>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
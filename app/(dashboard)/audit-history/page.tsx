// app/(dashboard)/audit-history/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface HistoryRecord {
  TxId: string;
  Timestamp: string;
  IsDelete: boolean;
  Value: any; // The EHR state at this transaction
}

export default function AuditHistoryPage() {
  const patientId = useAuthStore((state) => state.user?.patientId);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!patientId) return;
    async function fetchHistory() {
      try {
        const response = await api.get(`/ehr/${patientId}/history`);
        setHistory(response.data);
      } catch (error: any) {
        toast.error('Failed to fetch audit history', { description: error.response?.data?.message });
      } finally {
        setIsLoading(false);
      }
    }
    fetchHistory();
  }, [patientId]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">EHR Audit History</h1>
      <Card>
        <CardHeader>
          <CardTitle>Transaction Log</CardTitle>
          <CardDescription>
            This immutable log shows all changes made to your EHR on the blockchain.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Changed By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && [...Array(3)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={4}><Skeleton className="h-6 w-full" /></TableCell>
                </TableRow>
              ))}
              {!isLoading && history.map((record) => (
                <TableRow key={record.TxId}>
                  <TableCell>{new Date(record.Timestamp).toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-xs">{record.TxId.substring(0, 12)}...</TableCell>
                  <TableCell>{record.IsDelete ? 'Deleted' : 'Update/Create'}</TableCell>
                  <TableCell>{record.Value.LastUpdatedBy || 'System'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
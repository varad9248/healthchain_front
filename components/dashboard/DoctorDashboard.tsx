// components/dashboards/DoctorDashboard.tsx
'use client';

import { User, PaginatedEHRs } from '@/types';
import api from '@/lib/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DoctorDashboardProps {
  user: User;
}

export default function DoctorDashboard({ user }: DoctorDashboardProps) {
  const [data, setData] = useState<PaginatedEHRs | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchPatientList() {
      try {
        setIsLoading(true);
        // Fetch the list of patients this doctor is authorized to see
        const response = await api.get('/query/my-ehr');
        setData(response.data);
      } catch (error: any) {
        toast.error('Failed to fetch patient list', {
          description: error.response?.data?.message || error.message,
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchPatientList();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Patient List</h1>
      <Card>
        <CardHeader>
          <CardTitle>Authorized Patients</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Date of Birth</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                // Skeleton loading rows
                [...Array(3)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                  </TableRow>
                ))
              )}
              {!isLoading && data?.records?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    You do not have access to any patient records yet.
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && data?.records?.map((ehr) => (
                <TableRow key={ehr.ID}>
                  <TableCell className="font-mono">{ehr.ID}</TableCell>
                  <TableCell>{ehr.Name}</TableCell>
                  <TableCell>{ehr.DOB}</TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/patient/${ehr.ID}`}>View Record</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
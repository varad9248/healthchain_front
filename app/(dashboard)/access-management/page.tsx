// app/(dashboard)/access-management/page.tsx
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Trash2 } from 'lucide-react';

const formSchema = z.object({
  partyID: z
    .string()
    .min(3, 'Party ID is required')
    .includes(':', { message: 'Must be a valid Fabric ID (e.g., doctor:DrCharlie)' }),
});

export default function AccessManagementPage() {

  const patientId = useAuthStore((state) => state.user?.patientId);
  const [parties, setParties] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Function to refresh the list of authorized parties
  const fetchParties = async () => {
    if (!patientId) return;
    try {
      const response = await api.get(`/ehr/${patientId}`);
      const ehr: EHR = response.data;
      console.log(ehr.Authorized);
      setParties(ehr.Authorized || []);
    } catch (error: any) {
      toast.error('Failed to fetch access list', {
        description: error.response?.data?.message || error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchParties();
  }, [patientId]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { partyID: '' },
  });

  // Handle Granting Access
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await api.post(`/ehr/${patientId}/access`, values);
      toast.success('Access Granted', {
        description: `${values.partyID} can now view your record.`,
      });
      fetchParties(); // Refresh the list
      form.reset();
    } catch (error: any){
      console.log(error);
    }
  }

  // Handle Revoking Access
  const handleRevoke = async (partyID: string) => {
    if (!confirm(`Are you sure you want to revoke access for ${partyID}?`)) {
      return;
    }

    try {
      // Axios DELETE request with a body
      await api.delete(`/ehr/${patientId}/access`, {
        data: { partyID },
      });
      toast.success('Access Revoked', {
        description: `${partyID} can no longer view your record.`,
      });
      fetchParties(); // Refresh the list
    } catch (error: any) {
      toast.error('Failed to Revoke Access', {
        description: error.response?.data?.message || error.message,
      });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Access Management</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        {/* Grant Access Form */}
        <Card>
          <CardHeader>
            <CardTitle>Grant Access</CardTitle>
            <CardDescription>
              Enter the Fabric ID of the party you wish to grant access to.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="partyID"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Party Fabric ID</FormLabel>
                      <FormControl>
                        <Input placeholder="doctor:DrCharlie" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? 'Granting...' : 'Grant Access'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Authorized Parties List */}
        <Card>
          <CardHeader>
            <CardTitle>Authorized Parties</CardTitle>
            <CardDescription>
              This list shows who can currently access your record.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && <Skeleton className="h-20 w-full" />}
            {!isLoading && parties.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No parties have been granted access.
              </p>
            )}
            {!isLoading && (
              <ul className="space-y-2">
                {parties.map((party) => (
                  <li
                    key={party}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <span className="font-mono text-sm">{party}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleRevoke(party)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
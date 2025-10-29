// app/(dashboard)/research-consent/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { EHR } from '@/types';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Trash2 } from 'lucide-react';

const formSchema = z.object({
  researcherID: z.string().min(1, 'Researcher ID is required.'),
  scopeJson: z.string().min(2, 'Scope JSON is required (e.g., "{}")'),
  expiryTimestamp: z.string().optional(), // Using string for date-time local input
});

export default function ResearchConsentPage() {
  const patientId = useAuthStore((state) => state.user?.patientId);
  const [consents, setConsents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchConsents = async () => {
    if (!patientId) return;
    try {
      const response = await api.get(`/ehr/${patientId}`);
      const ehr: EHR = response.data;
      setConsents(ehr.ResearchConsents || []);
    } catch (error: any) {
      toast.error('Failed to fetch consents', { description: error.response?.data?.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConsents();
  }, [patientId]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { researcherID: '', scopeJson: '{\n  "fields": ["Diagnosis", "DOB"]\n}' },
  });

  // Handle Granting Consent
  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Validate JSON
    try {
      JSON.parse(values.scopeJson);
    } catch (e) {
      toast.error('Invalid JSON in Scope', { description: 'Please check your JSON formatting.' });
      return;
    }
    
    const apiValues = {
      ...values,
      expiryTimestamp: values.expiryTimestamp ? new Date(values.expiryTimestamp).toISOString() : null,
    };

    try {
      await api.post(`/research/${patientId}/consent`, apiValues);
      toast.success('Consent Granted');
      fetchConsents();
      form.reset();
    } catch (error: any) {
      toast.error('Failed to Grant Consent', { description: error.response?.data?.message });
    }
  }

  // Handle Revoking Consent
  async function handleRevoke(consentID: string) {
    if (!confirm('Are you sure you want to revoke this consent?')) return;

    try {
      await api.delete(`/research/${patientId}/consent/${consentID}`);
      toast.success('Consent Revoked');
      fetchConsents();
    } catch (error: any) {
      toast.error('Failed to Revoke Consent', { description: error.response?.data?.message });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Research Consent</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Grant New Consent</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="researcherID" render={({ field }) => (
                    <FormItem>
                    <FormLabel>researcher ID</FormLabel>
                    <FormControl>
                      <Input placeholder='researcher:Id' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="scopeJson" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Scope (JSON)</FormLabel>
                    <FormControl>
                      <Textarea placeholder='{ "fields": ["Diagnosis"] }' {...field} rows={6} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="expiryTimestamp" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry Date (Optional)</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Granting...' : 'Grant Consent'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Consents</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && <Skeleton className="h-20 w-full" />}
            {!isLoading && consents.length === 0 && (
              <p className="text-sm text-muted-foreground">No active consents found.</p>
            )}
            {!isLoading && (
              <ul className="space-y-2">
                {consents.map((consent) => (
                  <li key={consent.ConsentID} className="flex items-center justify-between rounded-md border p-3">
                    <div className="text-sm">
                      <p className="font-semibold">ID: {consent.ConsentID}</p>
                      <p className="font-mono text-xs">For: {consent.ResearcherID}</p>
                      <p className="text-xs text-muted-foreground">Expires: {consent.ExpiryTimestamp ? new Date(consent.ExpiryTimestamp).toLocaleString() : 'Never'}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleRevoke(consent.ConsentID)}>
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
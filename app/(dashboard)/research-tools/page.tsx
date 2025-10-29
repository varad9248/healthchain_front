// app/(dashboard)/research-tools/page.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  patientID: z.string().min(1, 'Patient ID is required.'),
  consentID: z.string().min(1, 'Consent ID is required.'),
});

export default function ResearchToolsPage() {
  const user = useAuthStore((state) => state.user);
  const [result, setResult] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { patientID: '', consentID: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const { patientID, consentID } = values;
      const response = await api.get(`/research/ehr/${patientID}?consentID=${consentID}`);
      setResult(JSON.stringify(response.data, null, 2));
      toast.success('Data fetched successfully');
    } catch (error: any) {
      setResult(null);
      toast.error('Failed to fetch data', { description: error.response?.data?.message });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Research Tools</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Researcher ID</CardTitle>
          <CardDescription>Share this ID with patients to request consent.</CardDescription>
        </CardHeader>
        <CardContent>
          <code className="p-2 bg-muted rounded font-mono">{user?.fabricId}</code>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Query Anonymized EHR</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="patientID" render={({ field }) => (/* ... Patient ID Input ... */)} />
              <FormField control={form.control} name="consentID" render={({ field }) => (/* ... Consent ID Input ... */)} />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Query Data
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader><CardTitle>Query Result</CardTitle></CardHeader>
          <CardContent>
            <pre className="p-4 bg-muted rounded-md overflow-x-auto">
              <code>{result}</code>
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
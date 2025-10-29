// app/(dashboard)/admin-query/page.tsx
'use client';

import api from '@/lib/api';
import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  queryString: z.string().min(2, 'Query string is required.'),
  pageSize: z.coerce.number().int().min(1).default(10),
  bookmark: z.string().optional(),
});

export default function AdminQueryPage() {
  const [result, setResult] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      queryString: '{\n  "selector": {\n    "docType": "EHR"\n  }\n}',
      pageSize: 10,
      bookmark: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await api.post(`/query/admin`, values);
      setResult(JSON.stringify(response.data, null, 2));
      toast.success('Query successful');
    } catch (error: any) {
      setResult(null);
      toast.error('Query Failed', { description: error.response?.data?.message });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin Ledger Query</h1>
      <Card>
        <CardHeader>
          <CardTitle>CouchDB Rich Query</CardTitle>
          <CardDescription>
            Enter a valid CouchDB query selector to search the ledger.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="queryString" render={({ field }) => (
                <FormItem>
                  <FormLabel>Query Selector</FormLabel>
                  <FormControl>
                    <Textarea placeholder='{ "selector": { ... } }' {...field} rows={10} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="pageSize" render={({ field }) => (/* ... PageSize Input ... */)} />
                <FormField control={form.control} name="bookmark" render={({ field }) => (/* ... Bookmark Input ... */)} />
              </div>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Execute Query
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
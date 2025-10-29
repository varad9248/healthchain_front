// components/forms/AddDiagnosticReportForm.tsx
'use client';

// This form uses the multi-file upload pattern, similar to SubmitClaimForm

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Loader2, Plus, Upload, File } from 'lucide-react';

interface AddDiagnosticReportFormProps {
  patientId: string;
  onRecordAdded: () => void;
}

// Schema matches 'diagnosticReportSchema' from backend
const formSchema = z.object({
  ReportType: z.string().min(1, 'Report Type is required.'),
  SummaryRef: z.string().optional(),
  DocHashes: z.array(z.string()).optional(), // Will be populated by file uploader
});

export function AddDiagnosticReportForm({ patientId, onRecordAdded }: AddDiagnosticReportFormProps) {
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; ref: string }[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { ReportType: '', SummaryRef: '', DocHashes: [] },
  });

  // Handle MULTI-File Upload (copied from SubmitClaimForm)
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    // ... (This logic is identical to SubmitClaimForm)
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    // ... (Promise.all logic)
    // On success:
    // const allFileRefs = [...form.getValues('DocHashes'), ...newFileRefs];
    // form.setValue('DocHashes', allFileRefs);
    // setUploadedFiles(allFiles);
  };

  // Handle Form Submission
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await api.post(`/ehr/${patientId}/diagnostic-report`, values);
      onRecordAdded();
      setOpen(false);
      form.reset();
      setUploadedFiles([]);
    } catch (error: any) {
      toast.error('Failed to Add Report', { description: error.response?.data?.message });
    }
  }

  const { isSubmitting } = form.formState;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Diagnostic Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Diagnostic Report</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="ReportType" render={({ field }) => (/* ... ReportType Input ... */)} />
            <FormField control={form.control} name="SummaryRef" render={({ field }) => (/* ... Summary Textarea ... */)} />
            
            {/* File Upload Section (Multi) */}
            <FormItem>
              <FormLabel>Attach Images/Documents</FormLabel>
              <FormControl>{/* ... (Multi-file upload input from SubmitClaimForm) ... */}</FormControl>
            </FormItem>
            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2 rounded-md border p-3">
                {/* ... (List of uploaded files) ... */}
              </div>
            )}
            
            <DialogFooter>
              <Button type="submit" disabled={isUploading || isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Report'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
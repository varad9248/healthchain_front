// components/forms/AddLabResultForm.tsx
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Loader2, Plus, Upload, CheckCircle } from 'lucide-react';

interface AddLabResultFormProps {
  patientId: string;
  onRecordAdded: () => void;
}

// Schema matches 'labResultSchema' from backend
const formSchema = z.object({
  TestName: z.string().min(1, 'Test Name is required.'),
  Value: z.string().min(1, 'Value is required.'), // Using string for 'any' type
  Unit: z.string().optional(),
  RefRange: z.string().optional(),
  NotesRef: z.string().optional(),
});

export function AddLabResultForm({ patientId, onRecordAdded }: AddLabResultFormProps) {
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { TestName: '', Value: '', Unit: '', RefRange: '', NotesRef: '' },
  });

  // Handle File Upload (copied from AddMedicalRecordForm)
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    // ... (This logic is identical to AddMedicalRecordForm)
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFileName(file.name);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('patientId', patientId);

    try {
      const response = await api.post('/files/upload', formData);
      form.setValue('NotesRef', response.data.fileRef);
      toast.success('File Uploaded');
    } catch (error: any) {
      toast.error('File Upload Failed', { description: error.response?.data?.message });
      setFileName(null);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Form Submission
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await api.post(`/ehr/${patientId}/lab-result`, values);
      onRecordAdded();
      setOpen(false);
      form.reset();
      setFileName(null);
    } catch (error: any) {
      toast.error('Failed to Add Lab Result', { description: error.response?.data?.message });
    }
  }

  const { isSubmitting } = form.formState;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Lab Result
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Lab Result</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="TestName" render={({ field }) => (/* ... TestName Input ... */)} />
              <FormField control={form.control} name="Value" render={({ field }) => (/* ... Value Input ... */)} />
              <FormField control={form.control} name="Unit" render={({ field }) => (/* ... Unit Input ... */)} />
              <FormField control={form.control} name="RefRange" render={({ field }) => (/* ... RefRange Input ... */)} />
            </div>
            
            {/* File Upload Section */}
            <FormItem>
              <FormLabel>Attach Full Report (Optional)</FormLabel>
              <FormControl>{/* ... (File upload logic from AddMedicalRecordForm) ... */}</FormControl>
            </FormItem>
            
            <DialogFooter>
              <Button type="submit" disabled={isUploading || isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Result'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
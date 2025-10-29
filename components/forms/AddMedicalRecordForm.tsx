// components/forms/AddMedicalRecordForm.tsx
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import api from '@/lib/api';
import { toast } from 'sonner';
import { Loader2, Plus, Upload, CheckCircle } from 'lucide-react';

interface AddMedicalRecordFormProps {
  patientId: string;
  onRecordAdded: () => void;
}

// Schema matches the 'medicalHistorySchema' from your backend
const formSchema = z.object({
  Diagnosis: z.string().min(1, 'Diagnosis is required.'),
  Prescription: z.string().optional(),
  NotesRef: z.string().optional(), // This will hold the FileRef CUID
});

export function AddMedicalRecordForm({
  patientId,
  onRecordAdded,
}: AddMedicalRecordFormProps) {
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      Diagnosis: '',
      Prescription: '',
      NotesRef: '',
    },
  });

  // 1. Handle File Upload
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFileName(file.name);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('patientId', patientId);

    try {
      // Upload the file first
      const response = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const fileRef = response.data.fileRef;
      
      // Set the returned fileRef into our form
      form.setValue('NotesRef', fileRef);
      toast.success('File Uploaded Successfully', {
        description: file.name,
      });

    } catch (error: any) {
      toast.error('File Upload Failed', {
        description: error.response?.data?.message || 'Please try again.',
      });
      setFileName(null);
      form.setValue('NotesRef', '');
    } finally {
      setIsUploading(false);
    }
  };

  // 2. Handle Form Submission
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // 'values' now contains Diagnosis, Prescription, and the fileRef (NotesRef)
      await api.post(`/ehr/${patientId}/medical-history`, values);
      
      onRecordAdded(); // Callback to refresh the parent page's data
      setOpen(false); // Close the modal
      form.reset(); // Clear the form
      setFileName(null); // Clear the file name

    } catch (error: any) {
      toast.error('Failed to Add Record', {
        description: error.response?.data?.message || 'An error occurred.',
      });
    }
  }

  const { isSubmitting } = form.formState;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Medical Record
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Medical Record</DialogTitle>
          <DialogDescription>
            This will append a new entry to the patient's permanent record.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="Diagnosis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Diagnosis</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Type 2 Diabetes" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="Prescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prescription</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Metformin 500mg once daily"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* File Upload Section */}
            <FormItem>
              <FormLabel>Attach Notes (Optional)</FormLabel>
              <FormControl>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm">
                    <label htmlFor="file-upload">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload File
                    </label>
                  </Button>
                  <Input 
                    id="file-upload" 
                    type="file" 
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={isUploading}
                  />
                  {isUploading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {fileName && !isUploading && (
                    <span className="text-sm text-green-600 flex items-center">
                      <CheckCircle className="mr-1 h-4 w-4" /> {fileName}
                    </span>
                  )}
                </div>
              </FormControl>
            </FormItem>
            
            <DialogFooter>
              <Button
                type="submit"
                disabled={isUploading || isSubmitting}
              >
                {(isUploading || isSubmitting) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isSubmitting ? 'Saving...' : 'Save Record'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
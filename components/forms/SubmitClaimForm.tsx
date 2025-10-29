// components/forms/SubmitClaimForm.tsx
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
import { Loader2, Plus, Upload, CheckCircle, File } from 'lucide-react';

interface SubmitClaimFormProps {
  patientId: string;
  onClaimSubmitted: () => void;
}

const formSchema = z.object({
  ClaimID: z.string().min(1, 'Claim ID is required.'),
  Amount: z.coerce.number().min(0.01, 'Amount must be positive.'),
  DocumentHashes: z.array(z.string()).min(1, 'At least one document is required.'),
});

export function SubmitClaimForm({
  patientId,
  onClaimSubmitted,
}: SubmitClaimFormProps) {
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; ref: string }[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ClaimID: '',
      Amount: 0,
      DocumentHashes: [],
    },
  });

  // Handle MULTI-File Upload
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const uploadPromises: Promise<{ name: string; ref: string }>[] = [];

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('patientId', patientId);

      const uploadPromise = api.post('/files/upload', formData)
        .then(response => ({
          name: file.name,
          ref: response.data.fileRef,
        }))
        .catch(err => {
          toast.error(`Failed to upload ${file.name}`);
          return Promise.reject(err); // Propagate error to Promise.all
        });
      uploadPromises.push(uploadPromise);
    }

    try {
      const results = await Promise.all(uploadPromises);
      const newFileRefs = results.map(res => res.ref);
      
      // Append new file refs to existing ones
      const allFileRefs = [...form.getValues('DocumentHashes'), ...newFileRefs];
      form.setValue('DocumentHashes', allFileRefs);
      
      const allFiles = [...uploadedFiles, ...results];
      setUploadedFiles(allFiles);

      toast.success(`Uploaded ${results.length} file(s) successfully.`);
    } catch (error) {
      toast.error('Some file uploads failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Form Submission
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await api.post(`/insurance/${patientId}/claims`, values);
      toast.success('Claim Submitted Successfully');
      onClaimSubmitted();
      setOpen(false);
      form.reset();
      setUploadedFiles([]);
    } catch (error: any) {
      toast.error('Failed to Submit Claim', {
        description: error.response?.data?.message,
      });
    }
  }

  const { isSubmitting } = form.formState;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Submit New Claim
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit New Insurance Claim</DialogTitle>
          <DialogDescription>
            Fill in the details below. All fields are required.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="ClaimID"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Claim Id</FormLabel>
                  <FormControl>
                    <Input type="text" placeholder="enter claim id" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="Amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Claim Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="150.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* File Upload Section */}
            <FormItem>
              <FormLabel>Supporting Documents</FormLabel>
              <FormControl>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    {isUploading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Upload Files
                  </label>
                </Button>
                <Input 
                  id="file-upload" 
                  type="file" 
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  multiple // Allow multiple files
                />
              </FormControl>
              <FormMessage />
            </FormItem>

            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2 rounded-md border p-3">
                <p className="text-sm font-medium">Uploaded Files:</p>
                {uploadedFiles.map((file, i) => (
                  <div key={i} className="text-sm text-green-600 flex items-center">
                    <File className="mr-2 h-4 w-4" /> {file.name}
                  </div>
                ))}
              </div>
            )}
            
            <DialogFooter>
              <Button type="submit" disabled={isUploading || isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Claim'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
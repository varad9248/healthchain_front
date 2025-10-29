// components/shared/DownloadButton.tsx
'use client';

import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface DownloadButtonProps {
  fileRef: string;
  originalName: string;
  className?: string;
}

export function DownloadButton({ fileRef, originalName, className }: DownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      const response = await api.get(`/files/${fileRef}`, {
        responseType: 'blob', // Important! This tells axios to expect binary data
      });

      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', originalName); // Use the original filename
      document.body.appendChild(link);
      link.click();
      
      // Clean up the blob URL and link
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Download Started', {
        description: originalName,
      });

    } catch (error: any) {
      console.error('Download failed', error);
      toast.error('Download Failed', {
        description: error.response?.data?.message || 'Could not retrieve file.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      onClick={handleDownload} 
      disabled={isLoading} 
      variant="outline" 
      size="sm"
      className={className}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Download className="mr-2 h-4 w-4" />
      )}
      {isLoading ? 'Downloading...' : originalName}
    </Button>
  );
}
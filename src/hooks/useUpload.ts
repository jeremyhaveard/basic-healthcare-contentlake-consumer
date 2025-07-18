// hooks/useUpload.ts
import type { UploadConfig } from '@/types/document';
import { useCallback, useState } from 'react';

export type UploadMethod = 'azure' | 'api';

interface UseUploadResult {
  activeUploadTab: UploadMethod;
  setActiveUploadTab: (method: UploadMethod) => void;
  isUploading: boolean;
  uploadProgress: number;
  uploadDocument: (
    file: File,
    config: UploadConfig,
    method: UploadMethod
  ) => Promise<void>;
}

export const useUpload = (): UseUploadResult => {
  const [activeUploadTab, setActiveUploadTab] = useState<UploadMethod>('azure');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadDocument = useCallback(
    async (
      file: File,
      config: UploadConfig,
      method: UploadMethod
    ): Promise<void> => {
      setIsUploading(true);
      setUploadProgress(0);

      try {
        // Simulate upload progress
        for (let i = 0; i <= 100; i += 10) {
          setUploadProgress(i);
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        if (method === 'azure') {
          // TODO: Implement Azure Blob Storage upload
          if (process.env.NODE_ENV === 'development') {
            // eslint-disable-next-line no-console
            console.log('Uploading to Azure:', {
              file: file.name,
              config: config.azure,
            });
          }
        } else {
          // TODO: Implement API upload
          if (process.env.NODE_ENV === 'development') {
            // eslint-disable-next-line no-console
            console.log('Uploading via API:', {
              file: file.name,
              config: config.api,
            });
          }
        }
      } catch (error) {
        // Log error for debugging in development
        if (process.env.NODE_ENV === 'development') {
          // eslint-disable-next-line no-console
          console.error('Upload failed:', error);
        }
        throw error;
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    []
  );

  return {
    activeUploadTab,
    setActiveUploadTab,
    isUploading,
    uploadProgress,
    uploadDocument,
  };
};

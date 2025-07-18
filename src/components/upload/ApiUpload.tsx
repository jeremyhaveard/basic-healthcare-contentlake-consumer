// components/upload/ApiUpload.tsx
'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { healthcareApiConfig } from '@/config/env';
import { healthcareApi, HealthcareApiError } from '@/services/healthcareApi';
import type { DocumentType } from '@/types/document';
import { AlertCircle, CheckCircle, Loader2, Upload } from 'lucide-react';
import React, { useRef, useState } from 'react';

interface UploadStatus {
  status: 'idle' | 'uploading' | 'success' | 'error';
  message: string;
  documentId?: string;
  progress?: number;
}

export const ApiUpload: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({
    status: 'idle',
    message: '',
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [patientId, setPatientId] = useState('');
  const [documentType, setDocumentType] =
    useState<DocumentType>('patient-record');
  const [description, setDescription] = useState('');
  const [apiKey, setApiKey] = useState('');

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles(files);
    setUploadStatus({
      status: 'idle',
      message: `${files.length} file(s) selected`,
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
    setUploadStatus({
      status: 'idle',
      message: `${files.length} file(s) selected`,
    });
  };

  const uploadFile = async (file: File): Promise<void> => {
    try {
      setUploadStatus({
        status: 'uploading',
        message: `Uploading ${file.name}...`,
        progress: 0,
      });

      // Update API key if provided
      if (apiKey) {
        healthcareApi.updateConfig({ apiKey });
      }

      const result = await healthcareApi.uploadDocument(file, {
        type: documentType,
        patientId,
        description,
        tags: [documentType, 'web-upload'],
        metadata: {
          originalName: file.name,
          uploadedBy: 'Web User',
          category: 'Healthcare Document',
          confidentialityLevel: 'confidential',
          keywords: [documentType, patientId],
          customFields: {
            uploadMethod: 'api',
            source: 'healthcare-document-center',
          },
        },
      });

      setUploadStatus({
        status: 'success',
        message: `Successfully uploaded ${file.name}`,
        documentId: result.documentId,
      });
    } catch (error) {
      // Log error for debugging in development
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Upload error:', error);
      }

      if (error instanceof HealthcareApiError) {
        setUploadStatus({
          status: 'error',
          message: `Upload failed: ${error.message} (Status: ${error.status})`,
        });
      } else {
        setUploadStatus({
          status: 'error',
          message: `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        });
      }
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setUploadStatus({
        status: 'error',
        message: 'Please select files to upload',
      });
      return;
    }

    if (!patientId.trim()) {
      setUploadStatus({
        status: 'error',
        message: 'Please enter a Patient ID',
      });
      return;
    }

    // Upload files sequentially
    for (const file of selectedFiles) {
      await uploadFile(file);
      // Small delay between uploads to prevent overwhelming the API
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  };

  const testConnection = async () => {
    setUploadStatus({
      status: 'uploading',
      message: 'Testing API connection...',
    });

    try {
      if (apiKey) {
        healthcareApi.updateConfig({ apiKey });
      }

      const result = await healthcareApi.testConnection();
      setUploadStatus({
        status: result.status === 'error' ? 'error' : 'success',
        message: result.message,
      });
    } catch (error) {
      setUploadStatus({
        status: 'error',
        message: `Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
    }
  };

  const getStatusIcon = () => {
    switch (uploadStatus.status) {
      case 'uploading':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4" />;
      case 'error':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center">
        <div className="mr-2 h-4 w-4 rounded-full bg-green-600"></div>
        <h3 className="text-lg font-medium text-gray-900">
          Healthcare API Upload
        </h3>
      </div>

      {/* API Configuration */}
      <div className="mb-4 space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            API Endpoint
          </label>
          <Input
            value={healthcareApiConfig.baseUrl}
            disabled
            className="bg-gray-50 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            API Key (Optional)
          </label>
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your API key"
            className="text-sm"
          />
          <p className="mt-1 text-xs text-gray-500">
            Leave empty to use default configuration
          </p>
        </div>

        <Button
          variant="outline"
          onClick={testConnection}
          disabled={uploadStatus.status === 'uploading'}
          className="w-full"
        >
          Test API Connection
        </Button>
      </div>

      {/* Document Metadata */}
      <div className="mb-4 space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Patient ID *
          </label>
          <Input
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="Enter patient ID"
            className="text-sm"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Document Type
          </label>
          <Select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value as DocumentType)}
            className="text-sm"
            options={[
              { value: 'patient-record', label: 'Patient Record' },
              { value: 'lab-report', label: 'Lab Report' },
              { value: 'medical-image', label: 'Medical Image' },
              { value: 'prescription', label: 'Prescription' },
              { value: 'discharge-summary', label: 'Discharge Summary' },
              { value: 'insurance-document', label: 'Insurance Document' },
            ]}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Description (Optional)
          </label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter document description"
            className="text-sm"
          />
        </div>
      </div>

      {/* File Upload Area */}
      <div
        className="mb-4 cursor-pointer rounded-lg border-2 border-dashed border-green-300 bg-green-50 p-6 text-center transition-colors hover:border-green-400"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={handleFileSelect}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleFileSelect();
          }
        }}
      >
        <Upload className="mx-auto mb-3 h-10 w-10 text-green-600" />
        <p className="text-md mb-1 font-medium text-gray-900">
          {selectedFiles.length > 0
            ? `${selectedFiles.length} file(s) selected`
            : 'Drop files for API upload'}
        </p>
        <p className="text-sm text-gray-600">
          Upload to healthcare-api-b98af810 • Up to 50MB
        </p>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          accept=".pdf,.docx,.jpg,.jpeg,.png,.dcm"
          onChange={handleFileChange}
        />
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="mb-4 rounded-lg border bg-gray-50 p-3">
          <h4 className="mb-2 text-sm font-medium text-gray-700">
            Selected Files:
          </h4>
          <ul className="space-y-1">
            {selectedFiles.map((file, index) => (
              <li
                key={index}
                className="flex items-center text-sm text-gray-600"
              >
                <span className="truncate">{file.name}</span>
                <span className="ml-auto text-xs">
                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Status Message */}
      {uploadStatus.message && (
        <div
          className={`mb-4 flex items-center rounded-lg p-3 ${
            uploadStatus.status === 'success'
              ? 'bg-green-50 text-green-800'
              : uploadStatus.status === 'error'
                ? 'bg-red-50 text-red-800'
                : 'bg-blue-50 text-blue-800'
          }`}
        >
          {getStatusIcon()}
          <span className="ml-2 text-sm">{uploadStatus.message}</span>
          {uploadStatus.documentId && (
            <span className="ml-2 rounded bg-white px-2 py-1 font-mono text-xs">
              ID: {uploadStatus.documentId}
            </span>
          )}
        </div>
      )}

      {/* Upload Progress */}
      {uploadStatus.status === 'uploading' &&
        uploadStatus.progress !== undefined && (
          <div className="mb-4">
            <div className="h-2 rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-green-600 transition-all duration-300"
                style={{ width: `${uploadStatus.progress}%` }}
              />
            </div>
          </div>
        )}

      <Button
        variant="primary"
        onClick={handleUpload}
        disabled={
          selectedFiles.length === 0 ||
          uploadStatus.status === 'uploading' ||
          !patientId.trim()
        }
        className="w-full bg-green-600 hover:bg-green-700 focus:ring-green-500"
      >
        {uploadStatus.status === 'uploading'
          ? 'Uploading...'
          : 'Upload to Healthcare API'}
      </Button>
    </div>
  );
};

// components/upload/ApiUpload.tsx
'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { healthcareApiConfig } from '@/config/env';
import { healthcareApi, HealthcareApiError } from '@/services/healthcareApi';
import type { DocumentType } from '@/types/document';
import {
  AlertCircle,
  CheckCircle,
  Info,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';

interface UploadStatus {
  status: 'idle' | 'uploading' | 'success' | 'error';
  message: string;
  documentId?: string;
  progress?: number;
  details?: string;
  timestamp?: Date;
}

interface UploadError {
  id: string;
  fileName: string;
  error: string;
  timestamp: Date;
  statusCode?: number;
}

export const ApiUpload: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({
    status: 'idle',
    message: '',
  });
  const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [patientId, setPatientId] = useState('');
  const [documentType, setDocumentType] =
    useState<DocumentType>('patient-record');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    isConnected: boolean;
    message: string;
    timestamp?: string;
  } | null>(null);

  const clearErrors = () => {
    setUploadErrors([]);
  };

  const addError = (fileName: string, error: string, statusCode?: number) => {
    const newError: UploadError = {
      id: Date.now().toString(),
      fileName,
      error,
      timestamp: new Date(),
      ...(statusCode !== undefined && { statusCode }),
    };
    setUploadErrors((prev) => [...prev, newError]);
  };

  const removeError = (errorId: string) => {
    setUploadErrors((prev) => prev.filter((error) => error.id !== errorId));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles(files);
    clearErrors();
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
    clearErrors();
    setUploadStatus({
      status: 'idle',
      message: `${files.length} file(s) selected`,
    });
  };

  const uploadFile = async (
    file: File,
    fileIndex: number,
    totalFiles: number
  ): Promise<boolean> => {
    try {
      setUploadStatus({
        status: 'uploading',
        message: `Uploading ${file.name} (${fileIndex + 1} of ${totalFiles})...`,
        progress: Math.round((fileIndex / totalFiles) * 100),
      });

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

      return true;
    } catch (error) {
      // Log error for debugging in development
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Upload error:', error);
      }

      let errorMessage = 'Unknown error occurred';
      let statusCode: number | undefined;

      if (error instanceof HealthcareApiError) {
        errorMessage = error.message;
        statusCode = error.status;

        // Provide more specific error messages based on status code
        switch (error.status) {
          case 401:
            errorMessage = 'Authentication failed. Please check your API key.';
            break;
          case 403:
            errorMessage =
              'Access denied. You may not have permission to upload files.';
            break;
          case 413:
            errorMessage = 'File too large. Maximum file size is 50MB.';
            break;
          case 415:
            errorMessage =
              'Unsupported file type. Please use PDF, DOCX, JPG, PNG, or DCM files.';
            break;
          case 429:
            errorMessage = 'Too many requests. Please wait and try again.';
            break;
          case 500:
            errorMessage =
              'Server error. The backend service may not be configured. Please try again later.';
            break;
          case 502:
          case 503:
          case 504:
            errorMessage =
              'Service temporarily unavailable. Please try again later.';
            break;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      addError(file.name, errorMessage, statusCode);
      return false;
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

    setIsUploading(true);
    clearErrors();

    let successCount = 0;
    let errorCount = 0;

    // Upload files sequentially
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      if (!file) continue;

      const success = await uploadFile(file, i, selectedFiles.length);

      if (success) {
        successCount++;
      } else {
        errorCount++;
      }

      // Small delay between uploads to prevent overwhelming the API
      if (i < selectedFiles.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    setIsUploading(false);

    // Final status update
    if (errorCount === 0) {
      setUploadStatus({
        status: 'success',
        message: `Successfully uploaded ${successCount} file(s)`,
        progress: 100,
        timestamp: new Date(),
      });
    } else if (successCount === 0) {
      setUploadStatus({
        status: 'error',
        message: `Failed to upload ${errorCount} file(s). See errors below.`,
        timestamp: new Date(),
      });
    } else {
      setUploadStatus({
        status: 'error',
        message: `Uploaded ${successCount} file(s), ${errorCount} failed. See errors below.`,
        timestamp: new Date(),
      });
    }
  };

  const testConnection = async () => {
    setIsTestingConnection(true);
    setConnectionStatus(null);
    setUploadStatus({
      status: 'uploading',
      message: 'Testing API connection...',
    });

    try {
      const result = await healthcareApi.testConnection();
      const isConnected = result.status !== 'error';

      setConnectionStatus({
        isConnected,
        message: result.message,
        timestamp: new Date().toLocaleTimeString(),
      });

      setUploadStatus({
        status: isConnected ? 'success' : 'error',
        message: result.message,
        details: isConnected
          ? 'API is ready to receive uploads'
          : 'Check your configuration and try again',
        timestamp: new Date(),
      });
    } catch (error) {
      const errorMessage =
        error instanceof HealthcareApiError
          ? error.message
          : `Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`;

      setConnectionStatus({
        isConnected: false,
        message: errorMessage,
        timestamp: new Date().toLocaleTimeString(),
      });

      setUploadStatus({
        status: 'error',
        message: errorMessage,
        details:
          'Check if the API Management service is running and properly configured',
        timestamp: new Date(),
      });
    } finally {
      setIsTestingConnection(false);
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
    <div>
      {/* API Configuration Info */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-start">
          <Info className="mt-0.5 mr-3 h-5 w-5 flex-shrink-0 text-blue-500" />
          <div className="text-sm">
            <p className="mb-1 font-medium text-gray-900">API Configuration</p>
            <p className="mb-2 text-gray-600">
              <strong>Endpoint:</strong> {healthcareApiConfig.baseUrl}
            </p>
            <p className="mb-3 text-gray-600">
              <strong>Authentication:</strong> API Management Subscription Key
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={testConnection}
              disabled={
                isTestingConnection || uploadStatus.status === 'uploading'
              }
            >
              {isTestingConnection ? 'Testing...' : 'Test Connection'}
            </Button>

            {/* Debug Info */}
            <div className="mt-2 text-xs text-gray-500">
              <p>API Endpoint: {healthcareApiConfig.baseUrl}</p>
              <p>
                Using Subscription Key:{' '}
                {healthcareApiConfig.apiKey ? 'Yes' : 'No'}
              </p>
            </div>

            {/* Connection Status */}
            {connectionStatus && (
              <div
                className={`mt-3 rounded-md border p-3 ${
                  connectionStatus.isConnected
                    ? 'border-green-200 bg-green-50'
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-center">
                  {connectionStatus.isConnected ? (
                    <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                  ) : (
                    <AlertCircle className="mr-2 h-4 w-4 text-red-500" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      connectionStatus.isConnected
                        ? 'text-green-800'
                        : 'text-red-800'
                    }`}
                  >
                    {connectionStatus.isConnected
                      ? 'Connected'
                      : 'Connection Failed'}
                  </span>
                  {connectionStatus.timestamp && (
                    <span className="ml-2 text-xs text-gray-500">
                      ({connectionStatus.timestamp})
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-sm ${
                    connectionStatus.isConnected
                      ? 'text-green-700'
                      : 'text-red-700'
                  }`}
                >
                  {connectionStatus.message}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Document Metadata */}
      <div className="mb-6 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Patient ID *
          </label>
          <Input
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="Enter patient ID"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Document Type
          </label>
          <Select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value as DocumentType)}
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
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Description (Optional)
          </label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter document description"
          />
        </div>
      </div>

      {/* File Upload Area */}
      <div
        className="mb-6 cursor-pointer rounded-lg border-2 border-dashed border-green-300 bg-green-50 p-8 text-center transition-colors hover:border-green-400"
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
        <Upload className="mx-auto mb-4 h-12 w-12 text-green-600" />
        <p className="mb-2 text-lg font-medium text-gray-900">
          {selectedFiles.length > 0
            ? `${selectedFiles.length} file(s) selected`
            : 'Drop files here or click to select'}
        </p>
        <p className="text-sm text-gray-600">
          Supports PDF, DOCX, JPG, PNG, DCM • Max 50MB per file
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
        <div className="mb-6 rounded-lg border bg-gray-50 p-4">
          <h4 className="mb-3 text-sm font-medium text-gray-700">
            Selected Files ({selectedFiles.length}):
          </h4>
          <ul className="space-y-2">
            {selectedFiles.map((file, index) => (
              <li
                key={index}
                className="flex items-center justify-between rounded bg-white p-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-900">
                    {file.name}
                  </p>
                  <p className="text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const newFiles = selectedFiles.filter(
                      (_, i) => i !== index
                    );
                    setSelectedFiles(newFiles);
                  }}
                  className="ml-2 p-1 text-gray-400 hover:text-red-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Status Message */}
      {uploadStatus.message && (
        <div
          className={`mb-4 rounded-lg p-4 ${
            uploadStatus.status === 'success'
              ? 'border border-green-200 bg-green-50'
              : uploadStatus.status === 'error'
                ? 'border border-red-200 bg-red-50'
                : 'border border-blue-200 bg-blue-50'
          }`}
        >
          <div className="flex items-start">
            <div
              className={`flex-shrink-0 ${
                uploadStatus.status === 'success'
                  ? 'text-green-600'
                  : uploadStatus.status === 'error'
                    ? 'text-red-600'
                    : 'text-blue-600'
              }`}
            >
              {getStatusIcon()}
            </div>
            <div className="ml-3 flex-1">
              <p
                className={`text-sm font-medium ${
                  uploadStatus.status === 'success'
                    ? 'text-green-800'
                    : uploadStatus.status === 'error'
                      ? 'text-red-800'
                      : 'text-blue-800'
                }`}
              >
                {uploadStatus.message}
              </p>
              {uploadStatus.details && (
                <p
                  className={`mt-1 text-sm ${
                    uploadStatus.status === 'success'
                      ? 'text-green-700'
                      : uploadStatus.status === 'error'
                        ? 'text-red-700'
                        : 'text-blue-700'
                  }`}
                >
                  {uploadStatus.details}
                </p>
              )}
              {uploadStatus.timestamp && (
                <p className="mt-2 text-xs text-gray-500">
                  {uploadStatus.timestamp.toLocaleTimeString()}
                </p>
              )}
            </div>
            {uploadStatus.documentId && (
              <div className="ml-4">
                <span className="inline-flex items-center rounded-md border bg-white px-2 py-1 text-xs font-medium text-gray-700">
                  ID: {uploadStatus.documentId}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upload Progress */}
      {uploadStatus.status === 'uploading' &&
        uploadStatus.progress !== undefined && (
          <div className="mb-4">
            <div className="mb-1 flex justify-between text-sm text-gray-600">
              <span>Upload Progress</span>
              <span>{uploadStatus.progress}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full bg-green-600 transition-all duration-300 ease-out"
                style={{ width: `${uploadStatus.progress}%` }}
              />
            </div>
          </div>
        )}

      {/* Error Messages */}
      {uploadErrors.length > 0 && (
        <div className="mb-6 space-y-3">
          <h4 className="flex items-center text-sm font-medium text-red-800">
            <AlertCircle className="mr-2 h-4 w-4" />
            Upload Errors ({uploadErrors.length})
          </h4>
          {uploadErrors.map((error) => (
            <div
              key={error.id}
              className="rounded-lg border border-red-200 bg-red-50 p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-800">
                    {error.fileName}
                  </p>
                  <p className="mt-1 text-sm text-red-700">{error.error}</p>
                  {error.statusCode && (
                    <p className="mt-1 text-xs text-red-600">
                      Status Code: {error.statusCode}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-red-600">
                    {error.timestamp.toLocaleTimeString()}
                  </p>
                </div>
                <button
                  onClick={() => removeError(error.id)}
                  className="ml-3 p-1 text-red-400 hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={clearErrors}
            className="border-red-300 text-red-600 hover:bg-red-50"
          >
            Clear All Errors
          </Button>
        </div>
      )}

      <Button
        variant="primary"
        onClick={handleUpload}
        disabled={
          selectedFiles.length === 0 || isUploading || !patientId.trim()
        }
        className="w-full bg-green-600 hover:bg-green-700 focus:ring-green-500"
        size="lg"
      >
        {isUploading
          ? `Uploading ${selectedFiles.length} file(s)...`
          : `Upload ${selectedFiles.length} file(s) to Healthcare API`}
      </Button>
    </div>
  );
};

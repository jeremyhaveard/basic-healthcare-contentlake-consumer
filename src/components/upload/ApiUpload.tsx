// components/upload/ApiUpload.tsx
'use client';

import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const ApiUpload: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    console.log('Dropped files:', files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    console.log('Selected files:', files);
  };

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center">
        <div className="mr-2 h-4 w-4 rounded-full bg-green-600"></div>
        <h3 className="text-lg font-medium text-gray-900">API Upload</h3>
      </div>

      {/* API Upload Area */}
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
          Drop files for API upload
        </p>
        <p className="text-sm text-gray-600">
          Upload through REST API • Up to 50MB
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

      {/* API Configuration */}
      <div className="mb-4 space-y-3">
        <Input
          label="API Endpoint"
          placeholder="https://api.healthcenter.com/documents/upload"
          className="text-sm"
        />
        <Input
          label="API Key"
          type="password"
          placeholder="Enter your API key"
          className="text-sm"
        />
      </div>

      <Button
        variant="primary"
        className="w-full bg-green-600 hover:bg-green-700 focus:ring-green-500"
      >
        Upload via API
      </Button>
    </div>
  );
};

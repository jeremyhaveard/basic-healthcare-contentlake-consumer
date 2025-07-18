// components/upload/AzureUpload.tsx
'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Upload } from 'lucide-react';
import React, { useRef } from 'react';

export const AzureUpload: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    // TODO: Implement Azure storage upload
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log('Dropped files:', files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    // TODO: Implement Azure storage upload
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log('Selected files:', files);
    }
  };

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center">
        <div className="mr-2 h-4 w-4 rounded-full bg-blue-600"></div>
        <h3 className="text-lg font-medium text-gray-900">
          Direct Azure Blob Storage
        </h3>
      </div>

      {/* Azure Upload Area */}
      <div
        className="mb-4 cursor-pointer rounded-lg border-2 border-dashed border-blue-300 bg-blue-50 p-6 text-center transition-colors hover:border-blue-400"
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
        <Upload className="mx-auto mb-3 h-10 w-10 text-blue-600" />
        <p className="text-md mb-1 font-medium text-gray-900">
          Drop files for Azure Blob Storage
        </p>
        <p className="text-sm text-gray-600">
          Direct upload to Azure container • Up to 100MB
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

      {/* Azure Configuration */}
      <div className="mb-4 grid grid-cols-2 gap-3">
        <Input
          label="Storage Account"
          placeholder="storageaccount"
          className="text-sm"
        />
        <Input label="Container" placeholder="documents" className="text-sm" />
      </div>

      <Button variant="primary" className="w-full">
        Upload to Azure Blob Storage
      </Button>
    </div>
  );
};

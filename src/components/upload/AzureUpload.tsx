// components/upload/AzureUpload.tsx
'use client';

import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const AzureUpload: React.FC = () => {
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
      <div className="flex items-center mb-4">
        <div className="w-4 h-4 bg-blue-600 rounded-full mr-2"></div>
        <h3 className="text-lg font-medium text-gray-900">Direct Azure Blob Storage</h3>
      </div>
      
      {/* Azure Upload Area */}
      <div 
        className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center mb-4 hover:border-blue-400 transition-colors cursor-pointer bg-blue-50"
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
        <Upload className="w-10 h-10 text-blue-600 mx-auto mb-3" />
        <p className="text-md font-medium text-gray-900 mb-1">Drop files for Azure Blob Storage</p>
        <p className="text-sm text-gray-600">Direct upload to Azure container • Up to 100MB</p>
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
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Input
          label="Storage Account"
          placeholder="storageaccount"
          className="text-sm"
        />
        <Input
          label="Container"
          placeholder="documents"
          className="text-sm"
        />
      </div>

      <Button variant="primary" className="w-full">
        Upload to Azure Blob Storage
      </Button>
    </div>
  );
};

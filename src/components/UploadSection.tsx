// components/UploadSection.tsx
'use client';

import React from 'react';
import { Upload } from 'lucide-react';
import { UploadTabs } from './upload/UploadTabs';
import { AzureUpload } from './upload/AzureUpload';
import { ApiUpload } from './upload/ApiUpload';
import { DocumentMetadataForm } from './upload/DocumentMetadataForm';
import { UploadStatus } from './upload/UploadStatus';
import { useUpload } from '@/hooks/useUpload';

export const UploadSection: React.FC = () => {
  const { activeUploadTab, setActiveUploadTab } = useUpload();

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center mb-6">
        <Upload className="w-6 h-6 text-green-600 mr-3" />
        <h2 className="text-xl font-semibold text-gray-900">Upload Documents</h2>
      </div>

      <UploadTabs 
        activeTab={activeUploadTab} 
        onTabChange={setActiveUploadTab} 
      />

      {activeUploadTab === 'azure' && <AzureUpload />}
      {activeUploadTab === 'api' && <ApiUpload />}

      <DocumentMetadataForm />
      <UploadStatus />
    </div>
  );
};

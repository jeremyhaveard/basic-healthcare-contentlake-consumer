// components/UploadSection.tsx
'use client';

import { Upload } from 'lucide-react';
import React from 'react';
import { ApiUpload } from './upload/ApiUpload';

export const UploadSection: React.FC = () => {
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center">
        <Upload className="mr-3 h-6 w-6 text-green-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          Upload Healthcare Documents
        </h2>
      </div>

      <div className="mb-4 rounded-lg bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <strong>🔒 Secure API Upload:</strong> Documents are uploaded directly
          to the Healthcare API Management gateway with proper authentication
          and encryption.
        </p>
      </div>

      <ApiUpload />
    </div>
  );
};

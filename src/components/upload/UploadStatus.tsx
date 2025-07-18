// components/upload/UploadStatus.tsx
'use client';

import React from 'react';

interface UploadStatusItem {
  id: string;
  name: string;
  method: 'azure' | 'api';
  status: 'uploaded' | 'processing' | 'error';
}

const mockUploads: UploadStatusItem[] = [
  {
    id: '1',
    name: 'Lab_Report_001.pdf',
    method: 'azure',
    status: 'uploaded',
  },
  {
    id: '2',
    name: 'MRI_Scan_Patient_123.dcm',
    method: 'api',
    status: 'uploaded',
  },
  {
    id: '3',
    name: 'Prescription_XYZ.pdf',
    method: 'azure',
    status: 'processing',
  },
];

export const UploadStatus: React.FC = () => {
  const getStatusDisplay = (status: string, method: string) => {
    switch (status) {
      case 'uploaded':
        return {
          text: method === 'azure' ? '✓ Azure Blob' : '✓ API Upload',
          className: 'text-green-600',
        };
      case 'processing':
        return {
          text:
            method === 'azure' ? '⏳ Azure Processing' : '⏳ API Processing',
          className: 'text-yellow-600',
        };
      case 'error':
        return {
          text: '❌ Upload Failed',
          className: 'text-red-600',
        };
      default:
        return {
          text: 'Unknown',
          className: 'text-gray-600',
        };
    }
  };

  const getMethodColor = (method: string) => {
    return method === 'azure' ? 'bg-blue-500' : 'bg-green-500';
  };

  return (
    <div className="mt-6 border-t pt-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">Recent Uploads</h3>
      <div className="space-y-2">
        {mockUploads.map((upload) => {
          const statusDisplay = getStatusDisplay(upload.status, upload.method);
          return (
            <div
              key={upload.id}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center">
                <div
                  className={`mr-2 h-2 w-2 rounded-full ${getMethodColor(upload.method)}`}
                ></div>
                <span className="text-gray-600">{upload.name}</span>
              </div>
              <span className={statusDisplay.className}>
                {statusDisplay.text}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

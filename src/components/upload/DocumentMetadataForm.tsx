// components/upload/DocumentMetadataForm.tsx
'use client';

import React from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const DOCUMENT_TYPE_OPTIONS = [
  { value: '', label: 'Select document type' },
  { value: 'lab-report', label: 'Lab Report' },
  { value: 'medical-image', label: 'Medical Image' },
  { value: 'patient-record', label: 'Patient Record' },
  { value: 'prescription', label: 'Prescription' },
  { value: 'discharge-summary', label: 'Discharge Summary' },
  { value: 'insurance-document', label: 'Insurance Document' },
];

export const DocumentMetadataForm: React.FC = () => {
  return (
    <div className="border-t pt-6">
      <h3 className="text-md font-medium text-gray-900 mb-4">Document Information</h3>
      <div className="space-y-3">
        <Select
          label="Document Type"
          options={DOCUMENT_TYPE_OPTIONS}
        />
        
        <Input
          label="Patient ID"
          placeholder="Enter patient identifier"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            placeholder="Brief description of the document..."
            rows={2}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-gray-500 focus:border-gray-500"
          />
        </div>
      </div>
    </div>
  );
};

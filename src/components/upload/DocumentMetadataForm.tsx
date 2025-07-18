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
      <h3 className="text-md mb-4 font-medium text-gray-900">
        Document Information
      </h3>
      <div className="space-y-3">
        <Select label="Document Type" options={DOCUMENT_TYPE_OPTIONS} />

        <Input label="Patient ID" placeholder="Enter patient identifier" />

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            placeholder="Brief description of the document..."
            rows={2}
            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-gray-500 focus:ring-gray-500"
          />
        </div>
      </div>
    </div>
  );
};

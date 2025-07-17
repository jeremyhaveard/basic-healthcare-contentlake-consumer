// components/upload/UploadTabs.tsx
'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { UploadMethod } from '@/hooks/useUpload';

interface UploadTabsProps {
  activeTab: UploadMethod;
  onTabChange: (tab: UploadMethod) => void;
}

export const UploadTabs: React.FC<UploadTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="flex mb-6 border-b">
      <button 
        onClick={() => onTabChange('azure')}
        className={cn(
          'px-4 py-2 text-sm font-medium transition-colors',
          activeTab === 'azure' 
            ? 'text-blue-600 border-b-2 border-blue-600' 
            : 'text-gray-500 hover:text-gray-700'
        )}
        type="button"
      >
        Azure Blob Storage
      </button>
      <button 
        onClick={() => onTabChange('api')}
        className={cn(
          'px-4 py-2 text-sm font-medium ml-4 transition-colors',
          activeTab === 'api' 
            ? 'text-green-600 border-b-2 border-green-600' 
            : 'text-gray-500 hover:text-gray-700'
        )}
        type="button"
      >
        API Upload
      </button>
    </div>
  );
};

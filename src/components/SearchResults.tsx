// components/SearchResults.tsx
'use client';

import React from 'react';
import { FileText, Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSearch } from '@/hooks/useSearch';
import { formatDate, formatFileSize } from '@/lib/utils';

export const SearchResults: React.FC = () => {
  const { searchResults, isSearching, hasSearched } = useSearch();

  const getDocumentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'lab-report': 'Lab Report',
      'medical-image': 'Medical Image',
      'patient-record': 'Patient Record',
      prescription: 'Prescription',
      'discharge-summary': 'Discharge Summary',
      'insurance-document': 'Insurance Document',
    };
    return labels[type] || type;
  };

  const getUploadMethodBadge = (method: string) => {
    return method === 'azure' ? (
      <span className="inline-flex rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
        Azure
      </span>
    ) : (
      <span className="inline-flex rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
        API
      </span>
    );
  };

  if (isSearching) {
    return (
      <div className="mt-8 rounded-lg border bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Search Results
          </h3>
        </div>
        <div className="p-6">
          <div className="py-12 text-center text-gray-500">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
            <p>Searching documents...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="mt-8 rounded-lg border bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Search Results
          </h3>
        </div>
        <div className="p-6">
          <div className="py-12 text-center text-gray-500">
            <FileText className="mx-auto mb-4 h-12 w-12 text-gray-300" />
            <p>
              No search performed yet. Use the search section above to find
              documents.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (searchResults.length === 0) {
    return (
      <div className="mt-8 rounded-lg border bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Search Results
          </h3>
        </div>
        <div className="p-6">
          <div className="py-12 text-center text-gray-500">
            <FileText className="mx-auto mb-4 h-12 w-12 text-gray-300" />
            <p>No documents found matching your search criteria.</p>
            <p className="mt-2 text-sm">
              Try adjusting your search terms or filters.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 rounded-lg border bg-white shadow-sm">
      <div className="border-b border-gray-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Search Results ({searchResults.length})
        </h3>
      </div>
      <div className="divide-y divide-gray-200">
        {searchResults.map((document) => (
          <div key={document.id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center">
                  <FileText className="mr-2 h-5 w-5 flex-shrink-0 text-gray-400" />
                  <h4 className="truncate text-lg font-medium text-gray-900">
                    {document.name}
                  </h4>
                  {getUploadMethodBadge(document.uploadMethod)}
                </div>

                <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-gray-600 md:grid-cols-4">
                  <div>
                    <span className="font-medium">Type:</span>{' '}
                    {getDocumentTypeLabel(document.type)}
                  </div>
                  <div>
                    <span className="font-medium">Patient:</span>{' '}
                    {document.patientId}
                  </div>
                  <div>
                    <span className="font-medium">Size:</span>{' '}
                    {formatFileSize(document.size)}
                  </div>
                  <div>
                    <span className="font-medium">Uploaded:</span>{' '}
                    {formatDate(document.uploadDate)}
                  </div>
                </div>

                {document.description && (
                  <p className="mb-3 text-sm text-gray-600">
                    {document.description}
                  </p>
                )}
              </div>

              <div className="ml-4 flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Eye className="mr-1 h-4 w-4" />
                  View
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="mr-1 h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

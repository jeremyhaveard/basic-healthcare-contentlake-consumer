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
      'prescription': 'Prescription',
      'discharge-summary': 'Discharge Summary',
      'insurance-document': 'Insurance Document',
    };
    return labels[type] || type;
  };

  const getUploadMethodBadge = (method: string) => {
    return method === 'azure' ? (
      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
        Azure
      </span>
    ) : (
      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
        API
      </span>
    );
  };

  if (isSearching) {
    return (
      <div className="mt-8 bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Search Results</h3>
        </div>
        <div className="p-6">
          <div className="text-center text-gray-500 py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Searching documents...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="mt-8 bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Search Results</h3>
        </div>
        <div className="p-6">
          <div className="text-center text-gray-500 py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p>No search performed yet. Use the search section above to find documents.</p>
          </div>
        </div>
      </div>
    );
  }

  if (searchResults.length === 0) {
    return (
      <div className="mt-8 bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Search Results</h3>
        </div>
        <div className="p-6">
          <div className="text-center text-gray-500 py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p>No documents found matching your search criteria.</p>
            <p className="text-sm mt-2">Try adjusting your search terms or filters.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Search Results ({searchResults.length})
        </h3>
      </div>
      <div className="divide-y divide-gray-200">
        {searchResults.map((document) => (
          <div key={document.id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center mb-2">
                  <FileText className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
                  <h4 className="text-lg font-medium text-gray-900 truncate">
                    {document.name}
                  </h4>
                  {getUploadMethodBadge(document.uploadMethod)}
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                  <div>
                    <span className="font-medium">Type:</span> {getDocumentTypeLabel(document.type)}
                  </div>
                  <div>
                    <span className="font-medium">Patient:</span> {document.patientId}
                  </div>
                  <div>
                    <span className="font-medium">Size:</span> {formatFileSize(document.size)}
                  </div>
                  <div>
                    <span className="font-medium">Uploaded:</span> {formatDate(document.uploadDate)}
                  </div>
                </div>
                
                {document.description && (
                  <p className="text-sm text-gray-600 mb-3">{document.description}</p>
                )}
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-1" />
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

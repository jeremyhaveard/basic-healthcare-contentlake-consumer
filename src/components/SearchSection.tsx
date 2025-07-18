// components/SearchSection.tsx
'use client';

import React from 'react';
import { Search, Calendar, FileText, Filter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useSearch } from '@/hooks/useSearch';

const DOCUMENT_TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'lab-report', label: 'Lab Reports' },
  { value: 'medical-image', label: 'Medical Images' },
  { value: 'patient-record', label: 'Patient Records' },
  { value: 'prescription', label: 'Prescriptions' },
];

const DATE_RANGE_OPTIONS = [
  { value: 'all', label: 'All Dates' },
  { value: 'last-7-days', label: 'Last 7 days' },
  { value: 'last-30-days', label: 'Last 30 days' },
  { value: 'last-90-days', label: 'Last 90 days' },
  { value: 'custom', label: 'Custom Range' },
];

export const SearchSection: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    filters,
    updateFilters,
    isSearching,
    performSearch,
  } = useSearch();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(e);
    }
  };

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center">
        <Search className="mr-3 h-6 w-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          Search Documents
        </h2>
      </div>

      <form onSubmit={handleSearch} className="space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search by patient name, document type, or keywords..."
            className="w-full rounded-lg border border-gray-300 py-3 pr-4 pl-10 focus:border-transparent focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Search Filters */}
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Document Type"
            options={DOCUMENT_TYPE_OPTIONS}
            value={filters.documentType}
            onChange={(e) =>
              updateFilters({
                documentType: e.target.value as
                  | 'all'
                  | 'lab-report'
                  | 'medical-image'
                  | 'patient-record'
                  | 'prescription',
              })
            }
          />
          <Select
            label="Date Range"
            options={DATE_RANGE_OPTIONS}
            value={filters.dateRange}
            onChange={(e) =>
              updateFilters({
                dateRange: e.target.value as
                  | 'all'
                  | 'last-7-days'
                  | 'last-30-days'
                  | 'last-90-days'
                  | 'custom',
              })
            }
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSearching || !searchQuery.trim()}
        >
          {isSearching ? 'Searching...' : 'Search Documents'}
        </Button>
      </form>

      {/* Recent Searches */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-medium text-gray-700">
          Recent Searches
        </h3>
        <div className="space-y-2">
          <button
            type="button"
            className="flex cursor-pointer items-center text-sm text-gray-600 transition-colors hover:text-blue-600"
            onClick={() => setSearchQuery('Lab reports from last week')}
          >
            <Calendar className="mr-2 h-4 w-4" />
            Lab reports from last week
          </button>
          <button
            type="button"
            className="flex cursor-pointer items-center text-sm text-gray-600 transition-colors hover:text-blue-600"
            onClick={() => setSearchQuery('Patient discharge summaries')}
          >
            <FileText className="mr-2 h-4 w-4" />
            Patient discharge summaries
          </button>
          <button
            type="button"
            className="flex cursor-pointer items-center text-sm text-gray-600 transition-colors hover:text-blue-600"
            onClick={() => setSearchQuery('MRI scans - radiology')}
          >
            <Filter className="mr-2 h-4 w-4" />
            MRI scans - radiology
          </button>
        </div>
      </div>
    </div>
  );
};

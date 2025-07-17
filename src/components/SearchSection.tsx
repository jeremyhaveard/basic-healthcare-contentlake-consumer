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
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center mb-6">
        <Search className="w-6 h-6 text-blue-600 mr-3" />
        <h2 className="text-xl font-semibold text-gray-900">Search Documents</h2>
      </div>
      
      <form onSubmit={handleSearch} className="space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search by patient name, document type, or keywords..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Search Filters */}
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Document Type"
            options={DOCUMENT_TYPE_OPTIONS}
            value={filters.documentType}
            onChange={(e) => updateFilters({ documentType: e.target.value as 'all' | 'lab-report' | 'medical-image' | 'patient-record' | 'prescription' })}
          />
          <Select
            label="Date Range"
            options={DATE_RANGE_OPTIONS}
            value={filters.dateRange}
            onChange={(e) => updateFilters({ dateRange: e.target.value as 'all' | 'last-7-days' | 'last-30-days' | 'last-90-days' | 'custom' })}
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
        <h3 className="text-sm font-medium text-gray-700 mb-3">Recent Searches</h3>
        <div className="space-y-2">
          <button
            type="button"
            className="flex items-center text-sm text-gray-600 hover:text-blue-600 cursor-pointer transition-colors"
            onClick={() => setSearchQuery('Lab reports from last week')}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Lab reports from last week
          </button>
          <button
            type="button"
            className="flex items-center text-sm text-gray-600 hover:text-blue-600 cursor-pointer transition-colors"
            onClick={() => setSearchQuery('Patient discharge summaries')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Patient discharge summaries
          </button>
          <button
            type="button"
            className="flex items-center text-sm text-gray-600 hover:text-blue-600 cursor-pointer transition-colors"
            onClick={() => setSearchQuery('MRI scans - radiology')}
          >
            <Filter className="w-4 h-4 mr-2" />
            MRI scans - radiology
          </button>
        </div>
      </div>
    </div>
  );
};

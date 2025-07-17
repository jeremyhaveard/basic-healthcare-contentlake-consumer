// hooks/useSearch.ts
import { useState, useCallback } from 'react';
import type { Document, SearchFilters } from '@/types/document';

interface UseSearchResult {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filters: SearchFilters;
  updateFilters: (filters: Partial<SearchFilters>) => void;
  searchResults: Document[];
  isSearching: boolean;
  hasSearched: boolean;
  performSearch: () => Promise<void>;
}

export const useSearch = (): UseSearchResult => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({
    documentType: 'all',
    dateRange: 'all',
  });
  const [searchResults, setSearchResults] = useState<Document[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const performSearch = useCallback(async (): Promise<void> => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock search results
      const mockResults: Document[] = [
        {
          id: '1',
          name: 'Lab_Report_Patient_123.pdf',
          type: 'lab-report',
          patientId: 'PAT-123',
          description: 'Blood work results',
          uploadMethod: 'azure',
          status: 'uploaded',
          uploadDate: new Date('2025-07-15'),
          size: 245760,
        },
        {
          id: '2',
          name: 'MRI_Scan_Brain.dcm',
          type: 'medical-image',
          patientId: 'PAT-456',
          description: 'Brain MRI scan',
          uploadMethod: 'api',
          status: 'uploaded',
          uploadDate: new Date('2025-07-14'),
          size: 52428800,
        },
      ];

      // Filter results based on search criteria
      const filteredResults = mockResults.filter(doc => {
        const matchesQuery = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           doc.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           doc.patientId.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesType = filters.documentType === 'all' || doc.type === filters.documentType;
        
        // Add date filtering logic here
        const matchesDate = true; // Simplified for now
        
        return matchesQuery && matchesType && matchesDate;
      });

      setSearchResults(filteredResults);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, filters]);

  return {
    searchQuery,
    setSearchQuery,
    filters,
    updateFilters,
    searchResults,
    isSearching,
    hasSearched,
    performSearch,
  };
};

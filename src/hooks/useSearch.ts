// hooks/useSearch.ts
import type { Document, SearchFilters } from '@/types/document';
import { useCallback, useState } from 'react';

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
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const performSearch = useCallback(async (): Promise<void> => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock search results - replace with actual API call
      const mockResults: Document[] = [
        {
          id: '1',
          name: 'Lab Results - Patient 001',
          type: 'lab-report',
          patientId: 'PAT-001',
          description: 'Blood work results from annual checkup',
          uploadMethod: 'azure',
          status: 'completed',
          uploadDate: new Date('2024-01-15'),
          lastModified: new Date('2024-01-15'),
          size: 245760,
          mimeType: 'application/pdf',
          checksum: 'sha256-abc123',
          metadata: {
            originalName: 'lab-results-001.pdf',
            uploadedBy: 'dr.smith@hospital.com',
            confidentialityLevel: 'confidential',
            keywords: ['blood', 'lab', 'annual'],
            customFields: {},
          },
          tags: ['blood-work', 'annual'],
          version: 1,
          isEncrypted: true,
          auditTrail: [],
        },
        {
          id: '2',
          name: 'X-Ray - Chest',
          type: 'medical-image',
          patientId: 'PAT-002',
          description: 'Chest X-ray for respiratory symptoms',
          uploadMethod: 'api',
          status: 'completed',
          uploadDate: new Date('2024-01-10'),
          lastModified: new Date('2024-01-10'),
          size: 52428800,
          mimeType: 'image/jpeg',
          checksum: 'sha256-def456',
          metadata: {
            originalName: 'chest-xray-002.jpg',
            uploadedBy: 'radiology@hospital.com',
            confidentialityLevel: 'confidential',
            keywords: ['xray', 'chest', 'respiratory'],
            customFields: {},
          },
          tags: ['x-ray', 'chest'],
          version: 1,
          isEncrypted: true,
          auditTrail: [],
        },
      ];

      // Filter results based on search criteria
      const filteredResults = mockResults.filter((doc) => {
        const matchesQuery =
          doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.patientId.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesType =
          filters.documentType === 'all' || doc.type === filters.documentType;

        // Add date filtering logic here
        const matchesDate = true; // Simplified for now

        return matchesQuery && matchesType && matchesDate;
      });

      setSearchResults(filteredResults);
    } catch (error) {
      // Log error for debugging in development
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Search failed:', error);
      }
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

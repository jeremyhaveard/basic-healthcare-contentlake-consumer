'use client';

import { SearchSection } from '@/components/SearchSection';
import { UploadSection } from '@/components/UploadSection';
import { SearchResults } from '@/components/SearchResults';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-2xl font-bold text-gray-900">Healthcare Document Center</h1>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Two Main Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SearchSection />
          <UploadSection />
        </div>

        {/* Search Results Section */}
        <SearchResults />
      </main>
    </div>
  );
}

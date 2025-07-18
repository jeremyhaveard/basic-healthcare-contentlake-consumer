'use client';

import { SearchSection } from '@/components/SearchSection';
import { UploadSection } from '@/components/UploadSection';
import { SearchResults } from '@/components/SearchResults';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Healthcare Document Center
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Two Main Sections */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <SearchSection />
          <UploadSection />
        </div>

        {/* Search Results Section */}
        <SearchResults />
      </main>
    </div>
  );
}

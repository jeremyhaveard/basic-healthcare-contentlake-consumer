'use client';

export default function Reports() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">Reports</h1>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Document Reports
          </h2>
          <p className="mb-6 text-gray-600">
            Generate and view reports on document processing and analytics.
          </p>

          <div className="space-y-4">
            <div className="rounded-lg border border-gray-200 p-4">
              <h3 className="text-lg font-medium text-gray-900">
                Monthly Document Summary
              </h3>
              <p className="text-gray-600">
                Overview of documents processed this month
              </p>
              <button className="mt-2 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                Generate Report
              </button>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
              <h3 className="text-lg font-medium text-gray-900">
                Search Analytics
              </h3>
              <p className="text-gray-600">
                Analysis of search patterns and performance
              </p>
              <button className="mt-2 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                Generate Report
              </button>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
              <h3 className="text-lg font-medium text-gray-900">
                System Performance
              </h3>
              <p className="text-gray-600">
                System performance and usage statistics
              </p>
              <button className="mt-2 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

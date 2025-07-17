'use client';

export default function Reports() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Reports</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Document Reports</h2>
          <p className="text-gray-600 mb-6">Generate and view reports on document processing and analytics.</p>
          
          <div className="space-y-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900">Monthly Document Summary</h3>
              <p className="text-gray-600">Overview of documents processed this month</p>
              <button className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Generate Report
              </button>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900">Search Analytics</h3>
              <p className="text-gray-600">Analysis of search patterns and performance</p>
              <button className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Generate Report
              </button>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900">System Performance</h3>
              <p className="text-gray-600">System performance and usage statistics</p>
              <button className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

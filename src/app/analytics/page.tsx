'use client';

export default function Analytics() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Analytics Dashboard
        </h1>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Document Statistics
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-lg bg-blue-50 p-4">
              <h3 className="text-lg font-medium text-blue-900">
                Total Documents
              </h3>
              <p className="text-3xl font-bold text-blue-600">0</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4">
              <h3 className="text-lg font-medium text-green-900">
                Processed Today
              </h3>
              <p className="text-3xl font-bold text-green-600">0</p>
            </div>
            <div className="rounded-lg bg-purple-50 p-4">
              <h3 className="text-lg font-medium text-purple-900">
                Search Queries
              </h3>
              <p className="text-3xl font-bold text-purple-600">0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

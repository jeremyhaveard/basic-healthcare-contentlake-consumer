'use client';

import { useState } from 'react';

export default function Settings() {
  const [settings, setSettings] = useState({
    notifications: true,
    autoProcess: false,
    maxFileSize: '10',
    retentionPeriod: '365'
  });

  const handleSettingChange = (key: string, value: boolean | string) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Application Settings</h2>
          
          <div className="space-y-6">
            {/* Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Email Notifications</h3>
                <p className="text-gray-600">Receive email notifications for document processing</p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded"
              />
            </div>

            {/* Auto Process */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Auto Process Documents</h3>
                <p className="text-gray-600">Automatically process uploaded documents</p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoProcess}
                onChange={(e) => handleSettingChange('autoProcess', e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded"
              />
            </div>

            {/* Max File Size */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Maximum File Size (MB)</h3>
              <input
                type="number"
                value={settings.maxFileSize}
                onChange={(e) => handleSettingChange('maxFileSize', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 w-32"
              />
            </div>

            {/* Retention Period */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Document Retention Period (days)</h3>
              <input
                type="number"
                value={settings.retentionPeriod}
                onChange={(e) => handleSettingChange('retentionPeriod', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 w-32"
              />
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

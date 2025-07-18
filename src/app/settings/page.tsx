'use client';

import { useState } from 'react';

export default function Settings() {
  const [settings, setSettings] = useState({
    notifications: true,
    autoProcess: false,
    maxFileSize: '10',
    retentionPeriod: '365',
  });

  const handleSettingChange = (key: string, value: boolean | string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">Settings</h1>

        <div className="rounded-lg bg-white p-6 shadow-md">
          <h2 className="mb-6 text-xl font-semibold text-gray-800">
            Application Settings
          </h2>

          <div className="space-y-6">
            {/* Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Email Notifications
                </h3>
                <p className="text-gray-600">
                  Receive email notifications for document processing
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) =>
                  handleSettingChange('notifications', e.target.checked)
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </div>

            {/* Auto Process */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Auto Process Documents
                </h3>
                <p className="text-gray-600">
                  Automatically process uploaded documents
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoProcess}
                onChange={(e) =>
                  handleSettingChange('autoProcess', e.target.checked)
                }
                className="h-4 w-4 rounded text-blue-600"
              />
            </div>

            {/* Max File Size */}
            <div>
              <h3 className="mb-2 text-lg font-medium text-gray-900">
                Maximum File Size (MB)
              </h3>
              <input
                type="number"
                value={settings.maxFileSize}
                onChange={(e) =>
                  handleSettingChange('maxFileSize', e.target.value)
                }
                className="w-32 rounded-md border border-gray-300 px-3 py-2"
              />
            </div>

            {/* Retention Period */}
            <div>
              <h3 className="mb-2 text-lg font-medium text-gray-900">
                Document Retention Period (days)
              </h3>
              <input
                type="number"
                value={settings.retentionPeriod}
                onChange={(e) =>
                  handleSettingChange('retentionPeriod', e.target.value)
                }
                className="w-32 rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <button className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700">
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

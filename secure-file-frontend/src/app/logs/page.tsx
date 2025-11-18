'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { mockAuth } from '@/lib/utils';

export default function Logs() {
  const [logs, setLogs] = useState<{ action: string; timestamp: string }[]>([]);

  useEffect(() => {
    if (!mockAuth.isAuthenticated()) window.location.href = '/login';
    const stored = localStorage.getItem('logs');
    setLogs(stored ? JSON.parse(stored) : []);
  }, []);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Activity Logs</h1>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.slice().reverse().map((log, idx) => (
                  <tr key={idx}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.action}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(log.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
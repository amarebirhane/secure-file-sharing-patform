'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { BarChart, PieChart } from 'lucide-react';
import { getUserAnalytics } from '@/lib/utils';

export default function Analytics() {
  const [insights, setInsights] = useState({ topFiles: [], usageTrend: [] });

  useEffect(() => {
    // Mock data
    setInsights({
      topFiles: ['file1.pdf (50 accesses)', 'image.jpg (30)'],
      usageTrend: [10, 20, 15, 30], // Weekly
    });
  }, []);

  const analytics = getUserAnalytics();

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Analytics</h1>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded shadow">
              <h2 className="flex items-center space-x-2 mb-4"><BarChart size={20} /><span>Top Accessed Files</span></h2>
              <ul>{insights.topFiles.map((file, i) => <li key={i}>{file}</li>)}</ul>
            </div>
            <div className="bg-white p-6 rounded shadow">
              <h2 className="flex items-center space-x-2 mb-4"><PieChart size={20} /><span>Storage Usage</span></h2>
              <p>{analytics.storageUsed} KB used</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
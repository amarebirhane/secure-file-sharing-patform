'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Users, Database, AlertTriangle } from 'lucide-react';
import { mockAuth } from '@/lib/utils';

export default function Admin() {
  const [metrics, setMetrics] = useState({ users: 0, storage: 0, activity: 0 });
  const [usersList, setUsersList] = useState([]);

  useEffect(() => {
    if (!mockAuth.isAdmin()) window.location.href = '/dashboard';
    // Mock fetch metrics
    setMetrics({ users: 150, storage: 50000, activity: 1200 });
    setUsersList([{ email: 'user1@example.com', role: 'user' }, { email: 'admin2@example.com', role: 'admin' }]);
  }, []);

  const suspendUser = (email: string) => {
    // Mock API call
    console.log(`Suspended ${email}`);
    addLog(`Admin suspended ${email}`);
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
          {/* Metrics */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded shadow flex items-center space-x-2">
              <Users size={24} />
              <div>Total Users: {metrics.users}</div>
            </div>
            <div className="bg-white p-4 rounded shadow flex items-center space-x-2">
              <Database size={24} />
              <div>Storage: {metrics.storage} MB</div>
            </div>
            <div className="bg-white p-4 rounded shadow flex items-center space-x-2">
              <AlertTriangle size={24} />
              <div>Activity: {metrics.activity} events</div>
            </div>
          </div>
          {/* User Management */}
          <div className="bg-white shadow rounded p-4 mb-6">
            <h2 className="text-xl font-bold mb-4">User Management</h2>
            <table className="w-full">
              <thead><tr><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
              <tbody>
                {usersList.map((user, i) => (
                  <tr key={i}>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td><button onClick={() => suspendUser(user.email)} className="text-red-600">Suspend</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Backup Controls */}
          <div className="bg-white shadow rounded p-4">
            <h2 className="text-xl font-bold mb-4">Backup & Recovery</h2>
            <button className="bg-green-600 text-white px-4 py-2 rounded">Trigger Snapshot</button>
            <button className="ml-2 bg-blue-600 text-white px-4 py-2 rounded">Restore Latest</button>
          </div>
        </div>
      </div>
    </>
  );
}
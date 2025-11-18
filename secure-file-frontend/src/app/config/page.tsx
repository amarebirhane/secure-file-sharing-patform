'use client';
import { useState } from 'react';
import Header from '@/components/Header';
import { Bell, Mail } from 'lucide-react';

export default function Config() {
  const [prefs, setPrefs] = useState({ email: true, inApp: true });

  const updatePref = (key: 'email' | 'inApp', value: boolean) => {
    setPrefs({ ...prefs, [key]: value });
    localStorage.setItem('notificationPrefs', JSON.stringify({ ...prefs, [key]: value }));
    // Mock API to backend
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-md mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Notification Settings</h1>
          <div className="bg-white p-6 rounded shadow space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Mail size={20} />
                <span>Email Notifications</span>
              </div>
              <input type="checkbox" checked={prefs.email} onChange={e => updatePref('email', e.target.checked)} />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell size={20} />
                <span>In-App Notifications</span>
              </div>
              <input type="checkbox" checked={prefs.inApp} onChange={e => updatePref('inApp', e.target.checked)} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
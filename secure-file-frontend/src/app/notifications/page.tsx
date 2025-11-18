'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { mockAuth, initSocket } from '@/lib/utils';

export default function Notifications() {
  const [notifs, setNotifs] = useState<{ id: string; message: string; timestamp: string; read: boolean }[]>([]);

  useEffect(() => {
    initSocket();
    const socket = initSocket();
    socket?.on('notification', (data: { message: string }) => {
      setNotifs(prev => [{ id: Date.now().toString(), message: data.message, timestamp: new Date().toISOString(), read: false }, ...prev]);
      socket?.emit('readNotification', { id: Date.now().toString() }); // Mark as read
    });
    // Load from localStorage or backend
    const stored = localStorage.getItem('notifications');
    if (stored) setNotifs(JSON.parse(stored));
    return () => socket?.off('notification');
  }, []);

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifs));
  }, [notifs]);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Notifications</h1>
          <div className="bg-white rounded-lg shadow">
            {notifs.map((n) => (
              <div key={n.id} className={`p-4 border-b ${n.read ? 'bg-gray-50' : 'bg-blue-50'}`}>
                <p className="text-sm text-gray-900">{n.message}</p>
                <p className="text-xs text-gray-500">{new Date(n.timestamp).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
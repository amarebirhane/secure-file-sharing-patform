'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LogOut, User, Bell } from 'lucide-react';
import { mockAuth, initSocket } from '@/lib/utils';
import { Badge } from './ui/badge'; // Optional: Add shadcn/ui for Badge if desired
import { Settings, BarChart3 } from 'lucide-react'; // For analytics/config
import { getUserAnalytics } from '@/lib/utils';


export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(0); // Mock count
  const user = mockAuth.getUser();
  const role = mockAuth.getRole();
  const analytics = getUserAnalytics();

  useEffect(() => {
    initSocket();
    // Listen for unread count (from socket)
    const socket = initSocket();
    socket?.on('unreadNotifications', (count: number) => setNotifications(count));
    return () => socket?.off('unreadNotifications');
  }, []);

  const handleLogout = () => {
    mockAuth.logout();
    disconnectSocket();
    window.location.href = '/login';
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href={user ? '/dashboard' : '/'} className="text-xl font-bold text-gray-800">
              SecureShare
            </Link>
          </div>
          <div className="hidden md:flex items-center space-x-4">
        {user && role !== 'guest' ? (
          <>
            <Link href="/upload" className="text-gray-600 hover:text-gray-900">Upload</Link>
            <Link href="/share" className="text-gray-600 hover:text-gray-900">Share</Link>
            <Link href="/backup" className="text-gray-600 hover:text-gray-900">Backup</Link>
            {role === 'admin' && <Link href="/admin" className="text-gray-600 hover:text-gray-900">Admin</Link>}
            <Link href="/analytics" className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
              <BarChart3 size={16} />
              <span>Insights ({analytics.fileCount})</span>
            </Link>
            <Link href="/config" className="text-gray-600 hover:text-gray-900">Settings</Link>
            <Link href="/logs" className="text-gray-600 hover:text-gray-900">Logs</Link>
            <div className="relative">
              <Link href="/notifications" className="flex items-center space-x-1 text-gray-600 hover:text-gray-900">
                <Bell size={20} />
                {notifications > 0 && <Badge className="h-5 w-5 flex items-center justify-center text-xs bg-red-500">{notifications}</Badge>}
              </Link>
            </div>
            <button onClick={handleLogout} className="flex items-center space-x-1 text-gray-600 hover:text-gray-900">
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <Link href="/login" className="text-gray-600 hover:text-gray-900">Login</Link>
        )}
          </div>
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="md:hidden bg-white border-t">
          {/* Mobile menu items */}
          {user ? (
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link href="/upload" className="block px-3 py-2 text-gray-600">Upload</Link>
              <Link href="/share" className="block px-3 py-2 text-gray-600">Share</Link>
              <Link href="/logs" className="block px-3 py-2 text-gray-600">Logs</Link>
              <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-gray-600">Logout</button>
            </div>
          ) : (
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link href="/login" className="block px-3 py-2 text-gray-600">Login</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/Header';
import { Link, Share2, Unlock } from 'lucide-react';
import { files } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ShareFile() {
  const params = useParams();
  const fileId = params.id as string;
  const file = files.find(f => f.id === fileId);
  const [shareLink, setShareLink] = useState('');
  const [expires, setExpires] = useState('');
  const [sharePassword, setSharePassword] = useState('');

  useEffect(() => {
    if (!file) return;
    const link = `${window.location.origin}/share/${fileId}`;
    setShareLink(link);
  }, [fileId, file]);

  const generateShare = () => {
    if (!file) return;
    const expDate = expires ? new Date(expires) : undefined;
    file.sharedLink = shareLink;
    file.expires = expDate;
    // Save to localStorage in prod, send via email API
    toast.success('Share link generated! Copy below.');
    navigator.clipboard.writeText(shareLink);
  };

  if (!file) return <div>File not found</div>;

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-md mx-auto px-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Share {file.name}</h1>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Expiration Date (optional)</label>
              <input
                type="datetime-local"
                value={expires}
                onChange={(e) => setExpires(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Password Protect (optional)</label>
              <input
                type="password"
                value={sharePassword}
                onChange={(e) => setSharePassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Set access password"
              />
            </div>
            <button onClick={generateShare} className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 mb-4">
              Generate Secure Link
            </button>
            {shareLink && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Share this link:</p>
                <div className="flex items-center space-x-2">
                  <input readOnly value={shareLink} className="flex-1 px-3 py-2 border rounded-md" />
                  <button onClick={() => navigator.clipboard.writeText(shareLink)} className="px-4 py-2 bg-gray-200 rounded-md">
                    Copy
                  </button>
                </div>
                {sharePassword && (
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Unlock size={14} />
                    <span>Password: {sharePassword}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
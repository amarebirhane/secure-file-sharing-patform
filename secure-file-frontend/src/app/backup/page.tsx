'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { Download, RefreshCw } from 'lucide-react';
import { files, createBackupZip } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Upload as UploadIcon } from 'lucide-react';
import JSZip from 'jszip';

export default function Backup() {
  const [loading, setLoading] = useState(false);

  const handleBackup = async () => {
    setLoading(true);
    try {
      const zipBlob = await createBackupZip(files);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `secure-share-backup-${new Date().toISOString().split('T')[0]}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Backup downloaded!');
      addLog('Created backup');
    } catch (error) {
      toast.error('Backup failed');
    }
    setLoading(false);
  };

  const handleRecovery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.name.endsWith('.zip')) {
      toast.error('Please select a ZIP backup');
      return;
    }
    const zip = await JSZip.loadAsync(file);
    // Parse and restore files (mock: add to fileTree)
    zip.forEach((relPath, zipEntry) => {
      zipEntry.async('uint8array').then(data => {
        // Decrypt mock, add to tree
        const newNode: FileNode = {
          id: uuidv4(),
          name: relPath,
          type: 'file' as const,
          size: data.length,
          encryptedData: btoa(String.fromCharCode(...data)), // Mock
        };
        fileTree.push(newNode);
        saveFileTree();
        toast.success(`Recovered ${relPath}`);
      });
    });
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Backup & Recovery</h1>
          <p className="text-gray-600 mb-6">Download all your files as an encrypted ZIP for backup. For recovery, upload the ZIP via a future import feature.</p>
          <button
            onClick={handleBackup}
            disabled={loading}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin mr-2 h-4 w-4" /> : <Download className="mr-2 h-4 w-4" />}
            Download Backup
          </button>
          <div className="mt-6">
            <h2 className="text-xl font-bold mb-4">Recovery</h2>
            <label className="block text-sm font-medium mb-2">Upload Backup ZIP</label>
            <input type="file" accept=".zip" onChange={handleRecovery} className="w-full px-3 py-2 border rounded" />
          </div>
        </div>
      </div>
    </>
  );
}
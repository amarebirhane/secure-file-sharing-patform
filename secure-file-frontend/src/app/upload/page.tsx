'use client';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Header from '@/components/Header';
import { Upload, Lock } from 'lucide-react';
import { encryptFile, files, saveFiles, addLog } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function Upload() {
  const [uploading, setUploading] = useState(false);
  const [password, setPassword] = useState('default');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    for (const file of acceptedFiles) {
      try {
        const encryptedData = await encryptFile(file, password);
        const newFile = {
          id: Date.now().toString(),
          name: file.name,
          encryptedData,
        };
        files.push(newFile);
        saveFiles();
        addLog(`Uploaded ${file.name}`);
        toast.success(`${file.name} uploaded securely!`);
      } catch (error) {
        toast.error('Upload failed');
      }
    }
    setUploading(false);
  }, [password]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'application/*': [], 'text/*': [] },
    multiple: true,
  });

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Upload Files</h1>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer ${
              isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <input {...getInputProps()} />
            {uploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Encrypting and uploading...</p>
              </div>
            ) : (
              <>
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg text-gray-600 mb-2">
                  {isDragActive ? 'Drop the files here ...' : 'Drag & drop files here, or click to select'}
                </p>
                <p className="text-sm text-gray-500 mb-4">Supports images, documents, and more (up to 10MB)</p>
                <div className="flex items-center justify-center space-x-2">
                  <Lock size={16} className="text-green-500" />
                  <span className="text-sm text-green-600">End-to-end encrypted</span>
                </div>
              </>
            )}
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Encryption Password (optional)</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Leave blank for default"
            />
          </div>
        </div>
      </div>
    </>
  );
}
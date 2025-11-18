'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { Download, Share, Trash2 } from 'lucide-react';
import { files, saveFiles, addLog } from '@/lib/utils';
import { mockAuth } from '@/lib/utils';
import TreeView from 'react-treeview'; // Simple tree for folders
import { Edit3, Tag, Filter, SortAsc } from 'lucide-react';

export default function Dashboard() {
  const [fileList, setFileList] = useState(files);
  const [fileTreeState, setFileTreeState] = useState<FileNode[]>(fileTree);
  const [filter, setFilter] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const role = mockAuth.getRole();
  const analytics = getUserAnalytics();

  useEffect(() => {
    setFileTreeState(fileTree);
    socketEvents.initListeners();
    socketEvents.presence(mockAuth.getUser()?.email || '');
    if (!mockAuth.isAuthenticated()) window.location.href = '/login';
    setFileList(files);
  }, []);

  const handleDelete = (id: string) => {
    const updated = files.filter(f => f.id !== id);
    files.length = 0;
    files.push(...updated);
    saveFiles();
    setFileList(updated);
    addLog(`Deleted file ${id}`);
  };

  const handleDownload = async (encryptedData: string, password: string = 'default') => {
    // Mock decrypt and download
    const decrypted = await decryptFile(encryptedData, password); // From utils
    const url = URL.createObjectURL(decrypted);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'file'; // Use original name in prod
    a.click();
    URL.revokeObjectURL(url);
    addLog('Downloaded file');
  };

  const filteredTree = fileTreeState.filter(node => 
    node.name.toLowerCase().includes(filter.toLowerCase()) || node.tags?.some(tag => tag.includes(filter))
  ).sort((a, b) => sortBy === 'name' ? a.name.localeCompare(b.name) : 0); // Mock sort

  const handleRename = (id: string, newName: string) => {
    const node = findNodeById(fileTreeState, id);
    if (node) {
      node.name = sanitize(newName);
      saveFileTree();
      setFileTreeState([...fileTreeState]);
      socketEvents.liveSync({ id, name: newName });
      addLog(`Renamed ${id} to ${newName}`);
    }
  };

  const handleTag = (id: string, tag: string) => {
    const node = findNodeById(fileTreeState, id);
    if (node) {
      node.tags = [...(node.tags || []), sanitize(tag)];
      saveFileTree();
      addLog(`Tagged ${id} with ${tag}`);
    }
  };

  const openLogsModal = (file: FileNode) => setSelectedFile(file);

  // Helper to find node in tree
  const findNodeById = (nodes: FileNode[], id: string): FileNode | null => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNodeById(node.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // Render tree (simplified)
  const renderTree = (nodes: FileNode[]) => (
    <ul>
      {nodes.map(node => (
        <li key={node.id} className="ml-4">
          <div className="flex items-center space-x-2 mb-2">
            <span>{node.type === 'folder' ? '📁' : '📄'}</span>
            <input
              defaultValue={node.name}
              onBlur={(e) => handleRename(node.id, e.target.value)}
              className="border rounded px-1"
            />
            <button onClick={() => handleTag(node.id, 'new-tag')}> <Tag size={12} /> </button>
            <button onClick={() => openLogsModal(node)}>Logs</button>
          </div>
          {node.children && renderTree(node.children)}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">My Files</h1>
          <Link href="/upload" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md mb-6 hover:bg-blue-700">
            Upload New File
          </Link>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {fileList.map((file) => (
                  <tr key={file.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{file.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 space-x-2">
                      <button onClick={() => handleDownload(file.encryptedData)} className="text-blue-600 hover:text-blue-900">
                        <Download size={16} />
                      </button>
                      <Link href={`/share/${file.id}`} className="text-green-600 hover:text-green-900">
                        <Share size={16} />
                      </Link>
                      <button onClick={() => handleDelete(file.id)} className="text-red-600 hover:text-red-900">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
          {/* Analytics Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded shadow">Storage: {analytics.storageUsed / 1024} KB</div>
            <div className="bg-white p-4 rounded shadow">Files: {analytics.fileCount}</div>
            <div className="bg-white p-4 rounded shadow">Activity: {analytics.recentActivity} actions</div>
          </div>
          {/* Filters */}
          <div className="flex space-x-4 mb-4">
            <input placeholder="Filter..." value={filter} onChange={e => setFilter(e.target.value)} className="border rounded px-2" />
            <button onClick={() => setSortBy(sortBy === 'name' ? 'date' : 'name')}><SortAsc size={16} /></button>
          </div>
          {/* File Tree */}
          <div className="bg-white shadow rounded p-4">{renderTree(filteredTree)}</div>
          {/* Logs Modal */}
          {selectedFile && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="bg-white p-6 rounded max-w-md">
                <h3>Access Logs for {selectedFile.name}</h3>
                <ul>
                  {selectedFile.accessLogs?.map((log, i) => (
                    <li key={i}>{log.user} {log.action} at {log.timestamp}</li>
                  )) || <li>No logs</li>}
                </ul>
                <button onClick={() => setSelectedFile(null)} className="mt-4 bg-red-600 text-white px-4 py-2 rounded">Close</button>
                <button onClick={exportLogs} className="ml-2 bg-blue-600 text-white px-4 py-2 rounded">Export</button>
              </div>
            </div>
          )}
          {role === 'admin' && <Link href="/admin">Admin Panel</Link>}
        </div>
      </div>


    </>
  );
}
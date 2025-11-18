import Header from '@/components/Header';
import Link from 'next/link';

export default function Home() {
  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center max-w-2xl px-4">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Secure Cloud File Sharing</h1>
          <p className="text-xl text-gray-600 mb-8">Store, manage, and share files with end-to-end encryption and granular permissions.</p>
          <div className="space-x-4">
            <Link href="/login" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
              Get Started
            </Link>
            <Link href="/register" className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50">
              Learn More
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
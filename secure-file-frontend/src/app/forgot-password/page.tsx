'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { mockAuth } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const router = useRouter();

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    await mockAuth.sendResetEmail(email);
    toast.success('Reset email sent! Check your console for token (demo).');
    setStep('reset');
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (mockAuth.resetPassword(email, token, newPassword)) {
      toast.success('Password reset successful!');
      router.push('/login');
    } else {
      toast.error('Invalid token');
    }
  };

  return (
    <>
      <Header />
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full space-y-8">
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {step === 'email' ? 'Forgot Password?' : 'Reset Password'}
          </h2>
          {step === 'email' ? (
            <form onSubmit={handleSendReset} className="mt-8 space-y-6">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-md">
                Send Reset Link
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="mt-8 space-y-6">
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter reset token from email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-md">
                Reset Password
              </button>
            </form>
          )}
          <div className="text-center">
            <button onClick={() => router.push('/login')} className="text-indigo-600 hover:text-indigo-500">
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
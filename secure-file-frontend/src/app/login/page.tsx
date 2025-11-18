'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { mockAuth } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'login' | 'otp'>('login');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      mockAuth.login(email, password); // Existing
      const sentOtp = await mockAuth.sendOTP(email); // Send OTP
      toast.success(`OTP sent! Check console for ${sentOtp} (demo).`);
      setStep('otp');
    } catch (error) {
      toast.error('Invalid credentials');
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (mockAuth.verifyOTP(email, otp)) {
      toast.success('Login successful!');
      initSocket(); // Connect real-time
      router.push('/dashboard');
    } else {
      toast.error('Invalid OTP');
    }
  };

  return (
    <>
      <Header />
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full space-y-8">
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {step === 'login' ? 'Sign in' : 'Verify OTP'}
          </h2>
          {step === 'login' ? (
            <form onSubmit={handleLogin} className="mt-8 space-y-6">
              {/* ... existing email/password inputs ... */}
              <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-md">
                Send OTP
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-8 space-y-6">
              <input
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-center text-lg tracking-widest"
                maxLength={6}
              />
              <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-md">
                Verify & Login
              </button>
            </form>
          )}
          {step === 'login' && (
            <div className="text-center">
              <a href="/forgot-password" className="text-indigo-600 hover:text-indigo-500">Forgot password?</a>
            </div>
          )}
          <div className="text-center">
            <a href="/register" className="text-indigo-600 hover:text-indigo-500">Create new account</a>
          </div>
        </div>
      </div>
    </>
  );
}
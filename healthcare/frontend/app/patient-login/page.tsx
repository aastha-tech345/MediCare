'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { patientLogin } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function PatientLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please provide email and password');
      return;
    }

    setLoading(true);

    try {
      const result = await patientLogin(email, password);

      if (result.success) {
        // Store patient data
        localStorage.setItem('patient', JSON.stringify(result.data.patient));
        localStorage.setItem('userRole', 'Patient');
        localStorage.setItem('userType', 'patient');
        
        // Store session if available
        if (result.data.session) {
          localStorage.setItem('accessToken', result.data.session.access_token);
        }
        
        toast.success('Login successful!');
        // Always redirect patients to patient dashboard
        setTimeout(() => router.push('/patient-dashboard'), 1000);
      } else {
        if ((result as any).requiresPasswordSet) {
          toast.error(result.message);
          // Could redirect to password set page here
        } else {
          toast.error(result.message);
        }
      }
    } catch (error: any) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="max-w-4xl w-full">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="grid md:grid-cols-2">
            {/* Left Side - Branding */}
            <div className="bg-gradient-to-br from-green-600 to-green-500 p-8 text-white flex flex-col justify-center">
              <div className="mb-6">
                <h1 className="text-3xl font-bold mb-3">Patient Portal</h1>
                <p className="text-green-100">Access your health records and appointments</p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center text-sm">✓</div>
                  <span className="text-sm">View your appointments</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center text-sm">✓</div>
                  <span className="text-sm">Check prescriptions</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center text-sm">✓</div>
                  <span className="text-sm">Access lab reports</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center text-sm">✓</div>
                  <span className="text-sm">Track your vitals</span>
                </div>
              </div>
            </div>

            {/* Right Side - Form */}
            <div className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-green-900">Patient Login</h2>
                <p className="text-gray-600 text-sm mt-1">Enter your credentials to continue</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>

              <div className="mt-4 text-center">
                <Link 
                  href="/patient-reset-password" 
                  className="text-sm text-green-600 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="mt-4 text-center">
                <p className="text-gray-600 text-sm">
                  Staff member?{' '}
                  <Link href="/login" className="text-green-600 font-semibold hover:underline">
                    Staff Login
                  </Link>
                </p>
              </div>

              <div className="mt-3">
                <Link href="/" className="block text-center text-gray-600 text-sm hover:text-green-600 transition">
                  ← Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

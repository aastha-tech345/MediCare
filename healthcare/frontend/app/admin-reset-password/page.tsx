'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getPatients, adminResetPassword } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      toast.error('Please login first');
      router.push('/login');
      return;
    }

    loadPatients(accessToken);
  }, [router]);

  const loadPatients = async (token: string) => {
    try {
      const result = await getPatients(token);
      if (result.success) {
        setPatients(result.data.patients || []);
      }
    } catch (error) {
      console.error('Error loading patients:', error);
      toast.error('Failed to load patients');
    }
  };

  const handleResetPassword = async () => {
    if (!selectedPatient) {
      toast.error('Please select a patient');
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        toast.error('Please login first');
        router.push('/login');
        return;
      }

      const result = await adminResetPassword(accessToken, selectedPatient.user_id, newPassword);

      if (result.success) {
        toast.success(`Password reset successfully for ${selectedPatient.first_name} ${selectedPatient.last_name}`);
        setSelectedPatient(null);
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(p => 
    `${p.first_name} ${p.last_name} ${p.email}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Admin Password Reset</CardTitle>
            <p className="text-sm text-gray-600">Reset patient passwords without email verification</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Patient Selection */}
            <div>
              <Label>Search Patient</Label>
              <Input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mb-3"
              />
              
              <div className="border rounded-lg max-h-64 overflow-y-auto">
                {filteredPatients.length === 0 ? (
                  <p className="p-4 text-gray-500 text-center">No patients found</p>
                ) : (
                  filteredPatients.map((patient) => (
                    <div
                      key={patient.id}
                      onClick={() => setSelectedPatient(patient)}
                      className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${
                        selectedPatient?.id === patient.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                      }`}
                    >
                      <p className="font-semibold">
                        {patient.first_name} {patient.last_name}
                      </p>
                      <p className="text-sm text-gray-600">{patient.email}</p>
                      <p className="text-xs text-gray-500">User ID: {patient.user_id}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Password Reset Form */}
            {selectedPatient && (
              <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm font-semibold text-blue-900">Selected Patient:</p>
                  <p className="text-lg font-bold">
                    {selectedPatient.first_name} {selectedPatient.last_name}
                  </p>
                  <p className="text-sm text-gray-600">{selectedPatient.email}</p>
                </div>

                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                  />
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleResetPassword}
                    disabled={loading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedPatient(null);
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t">
              <Button
                onClick={() => router.push('/dashboard')}
                variant="outline"
                className="w-full"
              >
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

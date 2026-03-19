'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/hooks/useLanguage';
import { 
  getProfile, 
  updateProfile, 
  getAppointments, 
  getPrescriptions,
  getPatients,
  getRoles 
} from '@/lib/api';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface Appointment {
  id: string;
  doctor_name: string;
  doctor_specialty?: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  reason?: string;
}

interface Prescription {
  id: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  status: string;
  prescribed_date: string;
}

interface Activity {
  type: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  status?: string;
  icon: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { t } = useLanguage();
  
  const [stats, setStats] = useState({
    appointments: 0,
    upcomingAppointments: 0,
    prescriptions: 0,
    activePrescriptions: 0,
    patients: 0,
    roles: 0,
  });

  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState<Prescription[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyContact: '',
    bloodGroup: '',
    allergies: '',
  });

  const [errors, setErrors] = useState({
    phone: '',
    zipCode: '',
  });

  useEffect(() => {
    const checkUser = () => {
      // Check if user is patient and redirect
      const userType = localStorage.getItem('userType');
      if (userType === 'patient') {
        router.push('/patient-dashboard');
        return;
      }

      const accessToken = localStorage.getItem('accessToken');
      const userData = localStorage.getItem('user');

      if (!accessToken || !userData) {
        router.push('/login');
        return;
      }

      setUser(JSON.parse(userData));
      loadAllData();
    };

    checkUser();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      loadAllData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [router]);

  const loadAllData = async (silent = false) => {
    if (!silent) setLoading(true);
    
    await Promise.all([
      loadProfile(),
      loadStats(),
      loadRecentAppointments(),
      loadRecentPrescriptions()
    ]);
    
    if (!silent) setLoading(false);
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadAllData(true);
    setRefreshing(false);
    toast.success('Dashboard refreshed!');
  };

  const loadStats = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) return;

    try {
      // Load appointments
      const appointmentsResult = await getAppointments(accessToken);
      const appointments = appointmentsResult.data?.appointments || [];
      
      // Count upcoming appointments
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const upcomingAppointments = appointments.filter((apt: Appointment) => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate >= today && apt.status !== 'cancelled';
      });

      // Load prescriptions
      const prescriptionsResult = await getPrescriptions(accessToken, 1, 100);
      const prescriptions = prescriptionsResult.data?.prescriptions || [];
      const activePrescriptions = prescriptions.filter((p: Prescription) => p.status === 'active');

      // Load patients (if admin/staff)
      let patientsCount = 0;
      try {
        const patientsResult = await getPatients(accessToken);
        patientsCount = patientsResult.data?.patients?.length || 0;
      } catch (error) {
        // User might not have permission
      }

      // Load roles (if admin)
      let rolesCount = 0;
      try {
        const rolesResult = await getRoles(accessToken);
        rolesCount = rolesResult.data?.roles?.length || 0;
      } catch (error) {
        // User might not have permission
      }

      setStats({
        appointments: appointments.length,
        upcomingAppointments: upcomingAppointments.length,
        prescriptions: prescriptions.length,
        activePrescriptions: activePrescriptions.length,
        patients: patientsCount,
        roles: rolesCount,
      });

      // Build recent activity
      const activities: Activity[] = [];
      
      // Add recent appointments
      appointments.slice(0, 3).forEach((apt: Appointment) => {
        activities.push({
          type: 'appointment',
          title: `Appointment with Dr. ${apt.doctor_name}`,
          description: apt.doctor_specialty || 'General Consultation',
          date: apt.appointment_date,
          time: apt.appointment_time,
          status: apt.status,
          icon: '📅'
        });
      });

      // Add recent prescriptions
      prescriptions.slice(0, 3).forEach((pres: Prescription) => {
        activities.push({
          type: 'prescription',
          title: pres.medication_name,
          description: `${pres.dosage} - ${pres.frequency}`,
          date: pres.prescribed_date,
          status: pres.status,
          icon: '💊'
        });
      });

      // Sort by date
      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecentActivity(activities.slice(0, 5));

    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadRecentAppointments = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) return;

    try {
      const result = await getAppointments(accessToken);
      if (result.success) {
        const appointments = result.data.appointments || [];
        setRecentAppointments(appointments.slice(0, 5));
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const loadRecentPrescriptions = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) return;

    try {
      const result = await getPrescriptions(accessToken, 1, 5);
      if (result.success) {
        const prescriptions = result.data.prescriptions || [];
        setRecentPrescriptions(prescriptions);
      }
    } catch (error) {
      console.error('Error loading prescriptions:', error);
    }
  };

  const loadProfile = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) return;

    try {
      const result = await getProfile(accessToken);
      
      if (result.success && result.data.profile) {
        const profile = result.data.profile;
        setFormData({
          fullName: profile.full_name || '',
          phone: profile.phone || '',
          dateOfBirth: profile.date_of_birth || '',
          gender: profile.gender || '',
          address: profile.address || '',
          city: profile.city || '',
          state: profile.state || '',
          zipCode: profile.zip_code || '',
          emergencyContact: profile.emergency_contact || '',
          bloodGroup: profile.blood_group || '',
          allergies: profile.allergies || '',
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const validatePhone = (phone: string) => {
    if (!phone) return '';
    if (!/^\d{10}$/.test(phone)) {
      return 'Phone number must be 10 digits';
    }
    return '';
  };

  const validateZipCode = (zip: string) => {
    if (!zip) return '';
    if (!/^\d{5,6}$/.test(zip)) {
      return 'Zip code must be 5-6 digits';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const phoneError = validatePhone(formData.phone);
    const zipError = validateZipCode(formData.zipCode);

    if (phoneError || zipError) {
      setErrors({ phone: phoneError, zipCode: zipError });
      return;
    }

    setSaving(true);

    try {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) return;

      const result = await updateProfile(accessToken, formData);

      if (result.success) {
        toast.success('Profile updated successfully!');
        setProfileModalOpen(false);
        loadProfile();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      {/* Welcome Section with Refresh */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                Welcome back, {user?.user_metadata?.full_name || 'User'}! 👋
                {refreshing && <span className="text-sm animate-spin">🔄</span>}
              </CardTitle>
              <CardDescription className="mt-2">
                {user?.email}
              </CardDescription>
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={refreshData}
                disabled={refreshing}
                className="hover:bg-blue-50"
              >
                {refreshing ? '🔄 Refreshing...' : '🔄 Refresh'}
              </Button>
              
              {/* Profile Edit Modal */}
              <Dialog open={profileModalOpen} onOpenChange={setProfileModalOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-900 hover:bg-blue-800 text-white">
                    ✏️ Edit Profile
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                    <DialogDescription>
                      Update your personal information
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Full Name */}
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="John Doe"
                        />
                      </div>

                      {/* Phone */}
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => {
                            setFormData({ ...formData, phone: e.target.value });
                            setErrors({ ...errors, phone: validatePhone(e.target.value) });
                          }}
                          placeholder="9876543210"
                          className={errors.phone ? 'border-red-500' : ''}
                        />
                        {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
                      </div>

                      {/* Date of Birth */}
                      <div className="space-y-2">
                        <Label htmlFor="dateOfBirth">Date of Birth</Label>
                        <Input
                          id="dateOfBirth"
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        />
                      </div>

                      {/* Gender */}
                      <div className="space-y-2">
                        <Label htmlFor="gender">Gender</Label>
                        <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Blood Group */}
                      <div className="space-y-2">
                        <Label htmlFor="bloodGroup">Blood Group</Label>
                        <Select value={formData.bloodGroup} onValueChange={(value) => setFormData({ ...formData, bloodGroup: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select blood group" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A+">A+</SelectItem>
                            <SelectItem value="A-">A-</SelectItem>
                            <SelectItem value="B+">B+</SelectItem>
                            <SelectItem value="B-">B-</SelectItem>
                            <SelectItem value="AB+">AB+</SelectItem>
                            <SelectItem value="AB-">AB-</SelectItem>
                            <SelectItem value="O+">O+</SelectItem>
                            <SelectItem value="O-">O-</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Emergency Contact */}
                      <div className="space-y-2">
                        <Label htmlFor="emergencyContact">Emergency Contact</Label>
                        <Input
                          id="emergencyContact"
                          value={formData.emergencyContact}
                          onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                          placeholder="9876543210"
                        />
                      </div>

                      {/* Address */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea
                          id="address"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="Street address"
                          rows={2}
                        />
                      </div>

                      {/* City */}
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="Mumbai"
                        />
                      </div>

                      {/* State */}
                      <div className="space-y-2">
                        <Label htmlFor="state">State</Label>
                        <Input
                          id="state"
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          placeholder="Maharashtra"
                        />
                      </div>

                      {/* Zip Code */}
                      <div className="space-y-2">
                        <Label htmlFor="zipCode">Zip Code</Label>
                        <Input
                          id="zipCode"
                          value={formData.zipCode}
                          onChange={(e) => {
                            setFormData({ ...formData, zipCode: e.target.value });
                            setErrors({ ...errors, zipCode: validateZipCode(e.target.value) });
                          }}
                          placeholder="400001"
                          className={errors.zipCode ? 'border-red-500' : ''}
                        />
                        {errors.zipCode && <p className="text-sm text-red-500">{errors.zipCode}</p>}
                      </div>

                      {/* Allergies */}
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="allergies">Allergies</Label>
                        <Textarea
                          id="allergies"
                          value={formData.allergies}
                          onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                          placeholder="List any allergies..."
                          rows={2}
                        />
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setProfileModalOpen(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={saving} className="flex-1 bg-blue-900 hover:bg-blue-800">
                        {saving ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Grid with Live Data */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Appointments
            </CardTitle>
            <span className="text-2xl">📅</span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">{stats.appointments}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.upcomingAppointments} upcoming
            </p>
            <div className="mt-2">
              <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-900 transition-all duration-500"
                  style={{ width: `${stats.appointments > 0 ? (stats.upcomingAppointments / stats.appointments) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Prescriptions
            </CardTitle>
            <span className="text-2xl">💊</span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">{stats.prescriptions}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.activePrescriptions} active
            </p>
            <div className="mt-2">
              <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-900 transition-all duration-500"
                  style={{ width: `${stats.prescriptions > 0 ? (stats.activePrescriptions / stats.prescriptions) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        {stats.patients > 0 && (
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Patients
              </CardTitle>
              <span className="text-2xl">👥</span>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900">{stats.patients}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Registered patients
              </p>
            </CardContent>
          </Card>
        )}

        {stats.roles > 0 && (
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                System Roles
              </CardTitle>
              <span className="text-2xl">🔐</span>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-900">{stats.roles}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Configured roles
              </p>
            </CardContent>
          </Card>
        )}

        {stats.patients === 0 && stats.roles === 0 && (
          <>
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Health Score
                </CardTitle>
                <span className="text-2xl">❤️</span>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-900">85%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Good health status
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Doctors Available
                </CardTitle>
                <span className="text-2xl">👨‍⚕️</span>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-teal-900">24</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Online now
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Quick Actions */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/appointments">
              <Button variant="outline" className="w-full h-20 text-lg hover:bg-blue-50 hover:border-blue-900 transition-all">
                📅 Book Appointment
              </Button>
            </Link>
            <Link href="/prescriptions">
              <Button variant="outline" className="w-full h-20 text-lg hover:bg-purple-50 hover:border-purple-900 transition-all">
                💊 View Prescriptions
              </Button>
            </Link>
            <Link href="/patients">
              <Button variant="outline" className="w-full h-20 text-lg hover:bg-green-50 hover:border-green-900 transition-all">
                👥 Manage Patients
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Data Grid */}
      <div className="grid gap-6 md:grid-cols-2 mb-6">
        {/* Recent Appointments */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Recent Appointments</CardTitle>
                <CardDescription>Your latest scheduled appointments</CardDescription>
              </div>
              <Link href="/appointments">
                <Button variant="ghost" size="sm">View All →</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentAppointments.length > 0 ? (
              <div className="space-y-4">
                {recentAppointments.map((appointment) => (
                  <div 
                    key={appointment.id} 
                    className="flex items-start gap-4 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-3xl">👨‍⚕️</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm truncate">
                          Dr. {appointment.doctor_name}
                        </p>
                        <Badge 
                          variant={
                            appointment.status === 'scheduled' ? 'default' :
                            appointment.status === 'completed' ? 'secondary' :
                            appointment.status === 'cancelled' ? 'destructive' :
                            'outline'
                          }
                          className="text-xs"
                        >
                          {appointment.status}
                        </Badge>
                      </div>
                      {appointment.doctor_specialty && (
                        <p className="text-xs text-gray-600 mb-1">{appointment.doctor_specialty}</p>
                      )}
                      <p className="text-xs text-gray-500">
                        📅 {new Date(appointment.appointment_date).toLocaleDateString()} at {appointment.appointment_time}
                      </p>
                      {appointment.reason && (
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          Reason: {appointment.reason}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <div className="text-4xl mb-2">📅</div>
                <p>No appointments yet</p>
                <Link href="/appointments">
                  <Button variant="link" className="mt-2">Book your first appointment</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Prescriptions */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Recent Prescriptions</CardTitle>
                <CardDescription>Your latest medications</CardDescription>
              </div>
              <Link href="/prescriptions">
                <Button variant="ghost" size="sm">View All →</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentPrescriptions.length > 0 ? (
              <div className="space-y-4">
                {recentPrescriptions.map((prescription) => (
                  <div 
                    key={prescription.id} 
                    className="flex items-start gap-4 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-3xl">💊</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm truncate">
                          {prescription.medication_name}
                        </p>
                        <Badge 
                          variant={
                            prescription.status === 'active' ? 'default' :
                            prescription.status === 'completed' ? 'secondary' :
                            'outline'
                          }
                          className="text-xs"
                        >
                          {prescription.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-1">
                        {prescription.dosage} - {prescription.frequency}
                      </p>
                      <p className="text-xs text-gray-500">
                        📅 Prescribed: {new Date(prescription.prescribed_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <div className="text-4xl mb-2">💊</div>
                <p>No prescriptions yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest healthcare activities</CardDescription>
        </CardHeader>
        <CardContent>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-4 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                >
                  <div className="text-3xl">{activity.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-sm truncate">{activity.title}</p>
                      {activity.status && (
                        <Badge variant="outline" className="text-xs">
                          {activity.status}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mb-1">{activity.description}</p>
                    <p className="text-xs text-gray-500">
                      📅 {new Date(activity.date).toLocaleDateString()}
                      {activity.time && ` at ${activity.time}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">📊</div>
              <p>No recent activity to display</p>
              <p className="text-xs mt-2">Your healthcare activities will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}

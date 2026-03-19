'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { LogOut, Calendar, Pill, Activity, FileText, User, Edit, Trash2 } from 'lucide-react';

interface Permission {
  section: string;
  can_view: boolean;
  can_edit: boolean;
  can_delete: boolean;
  is_own: boolean;
}

interface UserPermissions {
  userId: string;
  roleId: string;
  roleName: string;
  permissions: Permission[];
}

export default function PatientDashboard() {
  const router = useRouter();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<UserPermissions | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const userType = localStorage.getItem('userType');
    const patientData = localStorage.getItem('patient');

    // Redirect staff/admin to regular dashboard
    if (userType === 'staff' || userType === 'admin') {
      router.push('/dashboard');
      return;
    }

    // Check if patient is authenticated
    if (!patientData) {
      toast.error('Please login first');
      router.push('/patient-login');
      return;
    }

    const parsedPatient = JSON.parse(patientData);
    setPatient(parsedPatient);
    
    // Fetch permissions if user_id exists
    if (parsedPatient.user_id) {
      fetchPermissions(parsedPatient.user_id);
    } else {
      setLoading(false);
    }
  }, [router]);

  const fetchPermissions = async (userId: string) => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/permissions`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setPermissions(result.data);
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (section: string, action: 'view' | 'edit' | 'delete' = 'view') => {
    if (!permissions) return false;
    
    const permission = permissions.permissions.find(
      p => p.section.toLowerCase() === section.toLowerCase()
    );

    if (!permission) return false;

    switch (action) {
      case 'view':
        return permission.can_view;
      case 'edit':
        return permission.can_edit;
      case 'delete':
        return permission.can_delete;
      default:
        return false;
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Logged out successfully');
    router.push('/patient-login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Get available tabs based on permissions
  const availableTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity, show: hasPermission('Dashboard') },
    { id: 'appointments', label: 'Appointments', icon: Calendar, show: hasPermission('Appointments') },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill, show: hasPermission('Prescriptions') },
    { id: 'vitals', label: 'Vitals', icon: Activity, show: hasPermission('Vitals') },
    { id: 'diagnosis', label: 'Diagnosis', icon: FileText, show: hasPermission('Diagnosis') },
    { id: 'profile', label: 'Profile', icon: User, show: true },
  ].filter(tab => tab.show);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                Welcome, {patient?.first_name} {patient?.last_name}!
              </h1>
              <p className="text-green-100">
                Role: {permissions?.roleName || 'Patient'}
              </p>
            </div>
            <Button 
              onClick={handleLogout} 
              variant="outline" 
              className="bg-white text-green-600 hover:bg-green-50"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-4 overflow-x-auto">
            {availableTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-green-600 text-green-600 font-semibold'
                      : 'border-transparent text-gray-600 hover:text-green-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {activeTab === 'dashboard' && (
          <DashboardTab patient={patient} permissions={permissions} />
        )}
        {activeTab === 'appointments' && (
          <AppointmentsTab 
            patient={patient} 
            canEdit={hasPermission('Appointments', 'edit')}
            canDelete={hasPermission('Appointments', 'delete')}
          />
        )}
        {activeTab === 'prescriptions' && (
          <PrescriptionsTab 
            patient={patient}
            canEdit={hasPermission('Prescriptions', 'edit')}
            canDelete={hasPermission('Prescriptions', 'delete')}
          />
        )}
        {activeTab === 'vitals' && (
          <VitalsTab 
            patient={patient}
            canEdit={hasPermission('Vitals', 'edit')}
            canDelete={hasPermission('Vitals', 'delete')}
          />
        )}
        {activeTab === 'diagnosis' && (
          <DiagnosisTab 
            patient={patient}
            canEdit={hasPermission('Diagnosis', 'edit')}
            canDelete={hasPermission('Diagnosis', 'delete')}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileTab patient={patient} />
        )}
      </div>
    </div>
  );
}

// Dashboard Tab Component
function DashboardTab({ patient, permissions }: any) {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Blood Group</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {patient?.blood_group || 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Age</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {patient?.date_of_birth 
                ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()
                : 'N/A'} years
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Gender</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold capitalize">
              {patient?.gender || 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Phone</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-semibold text-purple-600">
              {patient?.phone || 'N/A'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Medical Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Medical Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-600">Allergies</p>
              <p className="text-sm">{patient?.allergies || 'None reported'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Chronic Conditions</p>
              <p className="text-sm">{patient?.chronic_conditions || 'None reported'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Current Medications</p>
              <p className="text-sm">{patient?.current_medications || 'None'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emergency Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-600">Name</p>
              <p className="text-sm">{patient?.emergency_contact_name || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Phone</p>
              <p className="text-sm">{patient?.emergency_contact_phone || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Relation</p>
              <p className="text-sm">{patient?.emergency_contact_relation || 'Not provided'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Permissions Display */}
      {permissions && (
        <Card>
          <CardHeader>
            <CardTitle>Your Permissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {permissions.permissions.map((perm: Permission, index: number) => (
                <div key={index} className="border rounded-lg p-3">
                  <p className="font-semibold text-sm mb-2">{perm.section}</p>
                  <div className="flex gap-2 flex-wrap">
                    {perm.can_view && <Badge variant="outline" className="text-xs">View</Badge>}
                    {perm.can_edit && <Badge variant="outline" className="text-xs bg-blue-50">Edit</Badge>}
                    {perm.can_delete && <Badge variant="outline" className="text-xs bg-red-50">Delete</Badge>}
                    {perm.is_own && <Badge variant="outline" className="text-xs bg-green-50">Own Data Only</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Appointments Tab Component
function AppointmentsTab({ patient, canEdit, canDelete }: any) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          My Appointments
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No appointments found</p>
          <p className="text-sm mt-2">
            {canEdit && 'You can book appointments'}
            {canDelete && canEdit && ' and cancel them'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Prescriptions Tab Component
function PrescriptionsTab({ patient, canEdit, canDelete }: any) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="h-5 w-5" />
          My Prescriptions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <Pill className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No prescriptions found</p>
          {!canEdit && !canDelete && (
            <p className="text-sm mt-2 text-amber-600">View only access</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Vitals Tab Component
function VitalsTab({ patient, canEdit, canDelete }: any) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          My Vitals
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <Activity className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No vitals recorded</p>
          {!canEdit && !canDelete && (
            <p className="text-sm mt-2 text-amber-600">View only access</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Diagnosis Tab Component
function DiagnosisTab({ patient, canEdit, canDelete }: any) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          My Diagnosis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No diagnosis records</p>
          {!canEdit && !canDelete && (
            <p className="text-sm mt-2 text-amber-600">View only access</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Profile Tab Component
function ProfileTab({ patient }: any) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          My Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-600">First Name</p>
            <p className="text-sm font-semibold">{patient?.first_name}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Last Name</p>
            <p className="text-sm font-semibold">{patient?.last_name}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Email</p>
            <p className="text-sm font-semibold">{patient?.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Phone</p>
            <p className="text-sm font-semibold">{patient?.phone}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Date of Birth</p>
            <p className="text-sm font-semibold">
              {patient?.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Blood Group</p>
            <p className="text-sm font-semibold">{patient?.blood_group || 'N/A'}</p>
          </div>
        </div>
        
        <div className="pt-4 border-t">
          <p className="text-sm font-medium text-gray-600 mb-2">Address</p>
          <p className="text-sm">
            {patient?.address && `${patient.address}, `}
            {patient?.city && `${patient.city}, `}
            {patient?.state && `${patient.state} `}
            {patient?.postal_code}
            {patient?.country && `, ${patient.country}`}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

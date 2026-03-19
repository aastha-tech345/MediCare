/**
 * API Utility with Authentication and RBAC
 * Handles all API calls with proper auth headers
 */

const API_URL = 'http://localhost:5000/api';

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

/**
 * Get auth headers with token
 */
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('accessToken');
  
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

/**
 * Handle API errors
 */
const handleApiError = (error: any): ApiResponse => {
  console.error('API Error:', error);
  
  if (error.code === 'SESSION_TIMEOUT') {
    // Redirect to login
    localStorage.clear();
    window.location.href = '/login';
  }
  
  return {
    success: false,
    message: error.message || 'An error occurred',
    errors: error.errors || []
  };
};

/**
 * Generic API call function
 */
const apiCall = async <T = any>(
  endpoint: string,
  method: string = 'GET',
  body?: any
): Promise<ApiResponse<T>> => {
  try {
    const options: RequestInit = {
      method,
      headers: getAuthHeaders(),
    };

    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
      return handleApiError(data);
    }

    return data;
  } catch (error: any) {
    return handleApiError(error);
  }
};

// ============ USER PERMISSIONS API ============

export const getUserPermissions = async (): Promise<ApiResponse> => {
  return apiCall('/auth/permissions', 'GET');
};

// ============ PATIENTS API (with RBAC) ============

export const getPatients = async (): Promise<ApiResponse> => {
  return apiCall('/patients', 'GET');
};

export const getPatientById = async (patientId: string): Promise<ApiResponse> => {
  return apiCall(`/patients/${patientId}`, 'GET');
};

export const getPatientByUserId = async (userId: string): Promise<ApiResponse> => {
  return apiCall(`/patients/user/${userId}`, 'GET');
};

export const createPatientSecure = async (patientData: any): Promise<ApiResponse> => {
  return apiCall('/patients', 'POST', patientData);
};

export const updatePatientSecure = async (patientId: string, patientData: any): Promise<ApiResponse> => {
  return apiCall(`/patients/${patientId}`, 'PUT', patientData);
};

export const deletePatientSecure = async (patientId: string): Promise<ApiResponse> => {
  return apiCall(`/patients/${patientId}`, 'DELETE');
};

// ============ APPOINTMENTS API (with RBAC) ============

export const getAppointmentsSecure = async (): Promise<ApiResponse> => {
  return apiCall('/appointments', 'GET');
};

export const createAppointmentSecure = async (appointmentData: any): Promise<ApiResponse> => {
  return apiCall('/appointments', 'POST', appointmentData);
};

export const updateAppointmentSecure = async (appointmentId: string, appointmentData: any): Promise<ApiResponse> => {
  return apiCall(`/appointments/${appointmentId}`, 'PUT', appointmentData);
};

export const deleteAppointmentSecure = async (appointmentId: string): Promise<ApiResponse> => {
  return apiCall(`/appointments/${appointmentId}`, 'DELETE');
};

// ============ PRESCRIPTIONS API (with RBAC) ============

export const getPrescriptionsSecure = async (): Promise<ApiResponse> => {
  return apiCall('/prescriptions', 'GET');
};

export const createPrescriptionSecure = async (prescriptionData: any): Promise<ApiResponse> => {
  return apiCall('/prescriptions', 'POST', prescriptionData);
};

export const updatePrescriptionSecure = async (prescriptionId: string, prescriptionData: any): Promise<ApiResponse> => {
  return apiCall(`/prescriptions/${prescriptionId}`, 'PUT', prescriptionData);
};

export const deletePrescriptionSecure = async (prescriptionId: string): Promise<ApiResponse> => {
  return apiCall(`/prescriptions/${prescriptionId}`, 'DELETE');
};

// ============ VITALS API (with RBAC) ============

export const getVitalsSecure = async (patientId: string): Promise<ApiResponse> => {
  return apiCall(`/vitals/patient/${patientId}`, 'GET');
};

export const createVitalSecure = async (vitalData: any): Promise<ApiResponse> => {
  return apiCall('/vitals', 'POST', vitalData);
};

export const updateVitalSecure = async (vitalId: string, vitalData: any): Promise<ApiResponse> => {
  return apiCall(`/vitals/${vitalId}`, 'PUT', vitalData);
};

export const deleteVitalSecure = async (vitalId: string): Promise<ApiResponse> => {
  return apiCall(`/vitals/${vitalId}`, 'DELETE');
};

// ============ DIAGNOSIS API (with RBAC) ============

export const getDiagnosisSecure = async (patientId: string): Promise<ApiResponse> => {
  return apiCall(`/diagnosis/patient/${patientId}`, 'GET');
};

export const createDiagnosisSecure = async (diagnosisData: any): Promise<ApiResponse> => {
  return apiCall('/diagnosis', 'POST', diagnosisData);
};

export const updateDiagnosisSecure = async (diagnosisId: string, diagnosisData: any): Promise<ApiResponse> => {
  return apiCall(`/diagnosis/${diagnosisId}`, 'PUT', diagnosisData);
};

export const deleteDiagnosisSecure = async (diagnosisId: string): Promise<ApiResponse> => {
  return apiCall(`/diagnosis/${diagnosisId}`, 'DELETE');
};

// ============ ROLES & PERMISSIONS API ============

export const getRolesSecure = async (): Promise<ApiResponse> => {
  return apiCall('/roles', 'GET');
};

export const getPermissionsSecure = async (roleId?: string): Promise<ApiResponse> => {
  const endpoint = roleId ? `/permissions?roleId=${roleId}` : '/permissions';
  return apiCall(endpoint, 'GET');
};

export const updatePermissionsSecure = async (roleId: string, permissions: any[]): Promise<ApiResponse> => {
  return apiCall('/permissions/bulk', 'POST', { roleId, permissions });
};

export default {
  getPatients,
  getPatientById,
  createPatientSecure,
  updatePatientSecure,
  deletePatientSecure,
  getAppointmentsSecure,
  createAppointmentSecure,
  updateAppointmentSecure,
  deleteAppointmentSecure,
  getPrescriptionsSecure,
  createPrescriptionSecure,
  updatePrescriptionSecure,
  deletePrescriptionSecure,
  getVitalsSecure,
  createVitalSecure,
  updateVitalSecure,
  deleteVitalSecure,
  getDiagnosisSecure,
  createDiagnosisSecure,
  updateDiagnosisSecure,
  deleteDiagnosisSecure,
  getRolesSecure,
  getPermissionsSecure,
  updatePermissionsSecure,
  getUserPermissions
};

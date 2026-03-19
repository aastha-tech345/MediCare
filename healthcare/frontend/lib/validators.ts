// Frontend validation utilities

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation (10 digits)
export const isValidPhone = (phone: string): boolean => {
  const cleanPhone = phone.replace(/\D/g, '');
  return /^\d{10}$/.test(cleanPhone);
};

// Password validation (min 6 chars, at least 1 letter and 1 number)
export const isValidPassword = (password: string): boolean => {
  return password.length >= 6 && /[a-zA-Z]/.test(password) && /\d/.test(password);
};

// Date validation (YYYY-MM-DD format)
export const isValidDate = (dateString: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

// Time validation (HH:MM format)
export const isValidTime = (timeString: string): boolean => {
  const regex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  return regex.test(timeString);
};

// Postal code validation (5-6 digits)
export const isValidPostalCode = (code: string): boolean => {
  return /^\d{5,6}$/.test(code);
};

// Gender validation
export const isValidGender = (gender: string): boolean => {
  return ['male', 'female', 'other'].includes(gender.toLowerCase());
};

// Blood group validation
export const isValidBloodGroup = (bloodGroup: string): boolean => {
  const validGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  return validGroups.includes(bloodGroup.toUpperCase());
};

// Name validation (letters, spaces, hyphens only)
export const isValidName = (name: string): boolean => {
  return /^[a-zA-Z\s-]+$/.test(name) && name.trim().length >= 2;
};

// Age validation
export const isValidAge = (dateOfBirth: string, minAge: number = 0): boolean => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age >= minAge && age <= 150;
};

// String length validation
export const isValidLength = (str: string, min: number, max: number): boolean => {
  const length = str.trim().length;
  return length >= min && length <= max;
};

// Sanitize input (remove dangerous characters)
export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};

// Validate required fields
export const validateRequired = (fields: string[], data: Record<string, any>): ValidationResult => {
  const missing: string[] = [];
  
  for (const field of fields) {
    if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
      missing.push(field);
    }
  }
  
  return {
    isValid: missing.length === 0,
    errors: missing.map(field => `${field} is required`)
  };
};

// Patient form validation
export const validatePatientForm = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.firstName || !isValidName(data.firstName)) {
    errors.push('Valid first name is required (letters, spaces, hyphens only, min 2 chars)');
  }
  
  if (!data.lastName || !isValidName(data.lastName)) {
    errors.push('Valid last name is required (letters, spaces, hyphens only, min 2 chars)');
  }
  
  if (!data.dateOfBirth || !isValidDate(data.dateOfBirth)) {
    errors.push('Valid date of birth is required (YYYY-MM-DD format)');
  } else if (!isValidAge(data.dateOfBirth, 0)) {
    errors.push('Invalid date of birth');
  }

  if (data.email && !isValidEmail(data.email)) {
    errors.push('Invalid email format');
  }
  
  if (data.phone && !isValidPhone(data.phone)) {
    errors.push('Invalid phone number (must be 10 digits)');
  }
  
  if (data.gender && !isValidGender(data.gender)) {
    errors.push('Invalid gender (must be male, female, or other)');
  }
  
  if (data.bloodGroup && !isValidBloodGroup(data.bloodGroup)) {
    errors.push('Invalid blood group');
  }
  
  if (data.postalCode && !isValidPostalCode(data.postalCode)) {
    errors.push('Invalid postal code (must be 5-6 digits)');
  }
  
  if (data.emergencyContactPhone && !isValidPhone(data.emergencyContactPhone)) {
    errors.push('Invalid emergency contact phone (must be 10 digits)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Appointment form validation
export const validateAppointmentForm = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.doctorName || !isValidName(data.doctorName)) {
    errors.push('Valid doctor name is required');
  }
  
  if (!data.appointmentDate || !isValidDate(data.appointmentDate)) {
    errors.push('Valid appointment date is required');
  } else {
    const appointmentDate = new Date(data.appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (appointmentDate < today) {
      errors.push('Appointment date cannot be in the past');
    }
  }
  
  if (!data.appointmentTime || !isValidTime(data.appointmentTime)) {
    errors.push('Valid appointment time is required (HH:MM format)');
  }
  
  if (data.reason && !isValidLength(data.reason, 3, 500)) {
    errors.push('Reason must be between 3 and 500 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Login form validation
export const validateLoginForm = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }
  
  if (!data.password || data.password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Register form validation
export const validateRegisterForm = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }
  
  if (!data.password || !isValidPassword(data.password)) {
    errors.push('Password must be at least 6 characters with at least 1 letter and 1 number');
  }
  
  if (data.fullName && !isValidName(data.fullName)) {
    errors.push('Valid full name is required (letters, spaces, hyphens only)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Prescription form validation
export const validatePrescriptionForm = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.medicationName || !isValidLength(data.medicationName, 2, 200)) {
    errors.push('Valid medication name is required (2-200 characters)');
  }
  
  if (!data.dosage || !isValidLength(data.dosage, 1, 100)) {
    errors.push('Valid dosage is required (1-100 characters)');
  }
  
  if (!data.frequency || !isValidLength(data.frequency, 2, 100)) {
    errors.push('Valid frequency is required (2-100 characters)');
  }
  
  if (data.refills !== undefined && (!Number.isInteger(data.refills) || data.refills < 0)) {
    errors.push('Refills must be a non-negative integer');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Vital signs validation
export const validateVitalForm = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (data.bloodPressureSystolic !== undefined && data.bloodPressureSystolic !== '') {
    const value = parseInt(data.bloodPressureSystolic);
    if (isNaN(value) || value < 50 || value > 250) {
      errors.push('Systolic blood pressure must be between 50 and 250 mmHg');
    }
  }
  
  if (data.bloodPressureDiastolic !== undefined && data.bloodPressureDiastolic !== '') {
    const value = parseInt(data.bloodPressureDiastolic);
    if (isNaN(value) || value < 30 || value > 150) {
      errors.push('Diastolic blood pressure must be between 30 and 150 mmHg');
    }
  }
  
  if (data.heartRate !== undefined && data.heartRate !== '') {
    const value = parseInt(data.heartRate);
    if (isNaN(value) || value < 30 || value > 250) {
      errors.push('Heart rate must be between 30 and 250 bpm');
    }
  }
  
  if (data.temperature !== undefined && data.temperature !== '') {
    const value = parseFloat(data.temperature);
    if (isNaN(value) || value < 90 || value > 110) {
      errors.push('Temperature must be between 90 and 110°F');
    }
  }
  
  if (data.weight !== undefined && data.weight !== '') {
    const value = parseFloat(data.weight);
    if (isNaN(value) || value < 1 || value > 1000) {
      errors.push('Weight must be between 1 and 1000 lbs');
    }
  }
  
  if (data.oxygenSaturation !== undefined && data.oxygenSaturation !== '') {
    const value = parseInt(data.oxygenSaturation);
    if (isNaN(value) || value < 50 || value > 100) {
      errors.push('Oxygen saturation must be between 50 and 100%');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Format phone number for display
export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

// Format date for display
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

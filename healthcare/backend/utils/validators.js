// Validation utility functions

// Email validation
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation (10 digits)
const isValidPhone = (phone) => {
  const cleanPhone = phone.replace(/\D/g, '');
  return /^\d{10}$/.test(cleanPhone);
};

// Password validation (min 6 chars, at least 1 letter and 1 number)
const isValidPassword = (password) => {
  return password.length >= 6 && /[a-zA-Z]/.test(password) && /\d/.test(password);
};

// Date validation (YYYY-MM-DD format)
const isValidDate = (dateString) => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

// Time validation (HH:MM format)
const isValidTime = (timeString) => {
  const regex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  return regex.test(timeString);
};

// Zip/Postal code validation (5-6 digits)
const isValidPostalCode = (code) => {
  return /^\d{5,6}$/.test(code);
};

// Gender validation
const isValidGender = (gender) => {
  return ['male', 'female', 'other'].includes(gender.toLowerCase());
};

// Blood group validation
const isValidBloodGroup = (bloodGroup) => {
  const validGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  return validGroups.includes(bloodGroup.toUpperCase());
};

// Name validation (letters, spaces, hyphens only)
const isValidName = (name) => {
  return /^[a-zA-Z\s-]+$/.test(name) && name.trim().length >= 2;
};

// UUID validation
const isValidUUID = (uuid) => {
  const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return regex.test(uuid);
};

// Age validation (must be 18+ for staff, any age for patients)
const isValidAge = (dateOfBirth, minAge = 0) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age >= minAge && age <= 150;
};

// URL validation
const isValidURL = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Number validation (positive integer)
const isPositiveInteger = (value) => {
  return Number.isInteger(value) && value > 0;
};

// String length validation
const isValidLength = (str, min, max) => {
  const length = str.trim().length;
  return length >= min && length <= max;
};

// Sanitize input (remove dangerous characters)
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

// Validate required fields
const validateRequired = (fields, data) => {
  const missing = [];
  
  for (const field of fields) {
    if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
      missing.push(field);
    }
  }
  
  return {
    isValid: missing.length === 0,
    missing
  };
};

// Comprehensive patient validation
const validatePatientData = (data) => {
  const errors = [];

  // Required fields
  if (!data.firstName || !isValidName(data.firstName)) {
    errors.push('Valid first name is required (letters, spaces, hyphens only, min 2 chars)');
  }
  
  if (!data.lastName || !isValidName(data.lastName)) {
    errors.push('Valid last name is required (letters, spaces, hyphens only, min 2 chars)');
  }
  
  if (!data.dateOfBirth || !isValidDate(data.dateOfBirth)) {
    errors.push('Valid date of birth is required (YYYY-MM-DD format)');
  } else if (!isValidAge(data.dateOfBirth, 0)) {
    errors.push('Invalid date of birth (age must be between 0 and 150)');
  }

  // Optional but validated if provided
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
    errors.push('Invalid blood group (must be A+, A-, B+, B-, AB+, AB-, O+, or O-)');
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

// Comprehensive appointment validation
const validateAppointmentData = (data) => {
  const errors = [];

  if (!data.doctorName || !isValidName(data.doctorName)) {
    errors.push('Valid doctor name is required');
  }
  
  if (!data.appointmentDate || !isValidDate(data.appointmentDate)) {
    errors.push('Valid appointment date is required (YYYY-MM-DD format)');
  } else {
    // Check if date is not in the past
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

// Comprehensive prescription validation
const validatePrescriptionData = (data) => {
  const errors = [];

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
  
  if (data.prescribedDate && !isValidDate(data.prescribedDate)) {
    errors.push('Invalid prescribed date format (YYYY-MM-DD)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Auth validation
const validateAuthData = (data, type = 'login') => {
  const errors = [];

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }
  
  if (type === 'register' || type === 'login' || type === 'reset') {
    if (!data.password) {
      errors.push('Password is required');
    } else if (type === 'register' && !isValidPassword(data.password)) {
      errors.push('Password must be at least 6 characters with at least 1 letter and 1 number');
    }
  }
  
  if (type === 'register' && data.fullName && !isValidName(data.fullName)) {
    errors.push('Valid full name is required (letters, spaces, hyphens only)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Vital signs validation
const validateVitalData = (data) => {
  const errors = [];

  if (data.bloodPressureSystolic !== undefined) {
    if (!Number.isInteger(data.bloodPressureSystolic) || data.bloodPressureSystolic < 50 || data.bloodPressureSystolic > 250) {
      errors.push('Systolic blood pressure must be between 50 and 250 mmHg');
    }
  }
  
  if (data.bloodPressureDiastolic !== undefined) {
    if (!Number.isInteger(data.bloodPressureDiastolic) || data.bloodPressureDiastolic < 30 || data.bloodPressureDiastolic > 150) {
      errors.push('Diastolic blood pressure must be between 30 and 150 mmHg');
    }
  }
  
  if (data.heartRate !== undefined) {
    if (!Number.isInteger(data.heartRate) || data.heartRate < 30 || data.heartRate > 250) {
      errors.push('Heart rate must be between 30 and 250 bpm');
    }
  }
  
  if (data.temperature !== undefined) {
    if (typeof data.temperature !== 'number' || data.temperature < 90 || data.temperature > 110) {
      errors.push('Temperature must be between 90 and 110°F');
    }
  }
  
  if (data.weight !== undefined) {
    if (typeof data.weight !== 'number' || data.weight < 1 || data.weight > 1000) {
      errors.push('Weight must be between 1 and 1000 lbs');
    }
  }
  
  if (data.height !== undefined) {
    if (typeof data.height !== 'number' || data.height < 10 || data.height > 100) {
      errors.push('Height must be between 10 and 100 inches');
    }
  }
  
  if (data.oxygenSaturation !== undefined) {
    if (!Number.isInteger(data.oxygenSaturation) || data.oxygenSaturation < 50 || data.oxygenSaturation > 100) {
      errors.push('Oxygen saturation must be between 50 and 100%');
    }
  }
  
  if (data.recordedDate && !isValidDate(data.recordedDate)) {
    errors.push('Invalid recorded date format (YYYY-MM-DD)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Diagnosis validation
const validateDiagnosisData = (data) => {
  const errors = [];

  if (!data.diagnosisCode || !isValidLength(data.diagnosisCode, 1, 20)) {
    errors.push('Valid diagnosis code is required (1-20 characters)');
  }
  
  if (!data.diagnosisName || !isValidLength(data.diagnosisName, 2, 200)) {
    errors.push('Valid diagnosis name is required (2-200 characters)');
  }
  
  if (data.diagnosedDate && !isValidDate(data.diagnosedDate)) {
    errors.push('Invalid diagnosed date format (YYYY-MM-DD)');
  }
  
  if (data.severity && !['mild', 'moderate', 'severe', 'critical'].includes(data.severity.toLowerCase())) {
    errors.push('Severity must be mild, moderate, severe, or critical');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isValidDate,
  isValidTime,
  isValidPostalCode,
  isValidGender,
  isValidBloodGroup,
  isValidName,
  isValidUUID,
  isValidAge,
  isValidURL,
  isPositiveInteger,
  isValidLength,
  sanitizeInput,
  validateRequired,
  validatePatientData,
  validateAppointmentData,
  validatePrescriptionData,
  validateAuthData,
  validateVitalData,
  validateDiagnosisData
};

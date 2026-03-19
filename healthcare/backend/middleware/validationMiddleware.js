/**
 * Validation Middleware - HIPAA Compliant
 * Comprehensive validation for healthcare data
 */

const validator = require('validator');

// Sanitize input to prevent XSS
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return validator.escape(input.trim());
  }
  return input;
};

// Validate email
const validateEmail = (email) => {
  if (!email) {
    return { valid: false, message: 'Email is required' };
  }
  if (!validator.isEmail(email)) {
    return { valid: false, message: 'Invalid email format' };
  }
  return { valid: true };
};

// Validate phone number
const validatePhone = (phone) => {
  if (!phone) {
    return { valid: true }; // Optional field
  }
  // Allow various formats: +1234567890, (123) 456-7890, 123-456-7890
  const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
  if (!phoneRegex.test(phone)) {
    return { valid: false, message: 'Invalid phone number format' };
  }
  return { valid: true };
};

// Validate date
const validateDate = (date, fieldName = 'Date') => {
  if (!date) {
    return { valid: false, message: `${fieldName} is required` };
  }
  if (!validator.isISO8601(date)) {
    return { valid: false, message: `Invalid ${fieldName} format. Use YYYY-MM-DD` };
  }
  return { valid: true };
};

// Validate date of birth (must be in past)
const validateDateOfBirth = (dob) => {
  const result = validateDate(dob, 'Date of birth');
  if (!result.valid) return result;

  const birthDate = new Date(dob);
  const today = new Date();
  
  if (birthDate >= today) {
    return { valid: false, message: 'Date of birth must be in the past' };
  }

  const age = today.getFullYear() - birthDate.getFullYear();
  if (age > 150) {
    return { valid: false, message: 'Invalid date of birth' };
  }

  return { valid: true };
};

// Validate password strength
const validatePassword = (password) => {
  if (!password) {
    return { valid: false, message: 'Password is required' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  if (!/(?=.*[a-z])/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/(?=.*[A-Z])/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/(?=.*\d)/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  if (!/(?=.*[@$!%*?&#])/.test(password)) {
    return { valid: false, message: 'Password must contain at least one special character (@$!%*?&#)' };
  }
  return { valid: true };
};

// Validate name
const validateName = (name, fieldName = 'Name') => {
  if (!name) {
    return { valid: false, message: `${fieldName} is required` };
  }
  if (name.length < 2) {
    return { valid: false, message: `${fieldName} must be at least 2 characters` };
  }
  if (name.length > 100) {
    return { valid: false, message: `${fieldName} must not exceed 100 characters` };
  }
  if (!/^[a-zA-Z\s'-]+$/.test(name)) {
    return { valid: false, message: `${fieldName} contains invalid characters` };
  }
  return { valid: true };
};

// Validate blood group
const validateBloodGroup = (bloodGroup) => {
  if (!bloodGroup) {
    return { valid: true }; // Optional
  }
  const validGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  if (!validGroups.includes(bloodGroup)) {
    return { valid: false, message: 'Invalid blood group. Must be one of: A+, A-, B+, B-, AB+, AB-, O+, O-' };
  }
  return { valid: true };
};

// Validate gender
const validateGender = (gender) => {
  if (!gender) {
    return { valid: true }; // Optional
  }
  const validGenders = ['Male', 'Female', 'Other', 'Prefer not to say'];
  if (!validGenders.includes(gender)) {
    return { valid: false, message: 'Invalid gender value' };
  }
  return { valid: true };
};

// Validate vital signs
const validateVitals = (vitals) => {
  const errors = [];

  if (vitals.blood_pressure) {
    const bpRegex = /^\d{2,3}\/\d{2,3}$/;
    if (!bpRegex.test(vitals.blood_pressure)) {
      errors.push('Blood pressure must be in format: 120/80');
    }
  }

  if (vitals.heart_rate) {
    const hr = parseInt(vitals.heart_rate);
    if (isNaN(hr) || hr < 30 || hr > 250) {
      errors.push('Heart rate must be between 30 and 250 bpm');
    }
  }

  if (vitals.temperature) {
    const temp = parseFloat(vitals.temperature);
    if (isNaN(temp) || temp < 90 || temp > 110) {
      errors.push('Temperature must be between 90°F and 110°F');
    }
  }

  if (vitals.weight) {
    const weight = parseFloat(vitals.weight);
    if (isNaN(weight) || weight < 0 || weight > 500) {
      errors.push('Weight must be between 0 and 500 kg');
    }
  }

  if (vitals.height) {
    const height = parseFloat(vitals.height);
    if (isNaN(height) || height < 0 || height > 300) {
      errors.push('Height must be between 0 and 300 cm');
    }
  }

  if (errors.length > 0) {
    return { valid: false, message: errors.join(', ') };
  }

  return { valid: true };
};

// Middleware: Validate patient creation
const validatePatientCreation = (req, res, next) => {
  const errors = [];
  const { firstName, lastName, dateOfBirth, email, phone, gender, bloodGroup } = req.body;

  // Required fields
  const firstNameValidation = validateName(firstName, 'First name');
  if (!firstNameValidation.valid) errors.push(firstNameValidation.message);

  const lastNameValidation = validateName(lastName, 'Last name');
  if (!lastNameValidation.valid) errors.push(lastNameValidation.message);

  const dobValidation = validateDateOfBirth(dateOfBirth);
  if (!dobValidation.valid) errors.push(dobValidation.message);

  // Optional but validated if provided
  if (email) {
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) errors.push(emailValidation.message);
  }

  if (phone) {
    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) errors.push(phoneValidation.message);
  }

  const genderValidation = validateGender(gender);
  if (!genderValidation.valid) errors.push(genderValidation.message);

  const bloodGroupValidation = validateBloodGroup(bloodGroup);
  if (!bloodGroupValidation.valid) errors.push(bloodGroupValidation.message);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  // Sanitize inputs
  req.body.firstName = sanitizeInput(firstName);
  req.body.lastName = sanitizeInput(lastName);
  if (email) req.body.email = sanitizeInput(email);
  if (phone) req.body.phone = sanitizeInput(phone);

  next();
};

// Middleware: Validate appointment creation
const validateAppointmentCreation = (req, res, next) => {
  const errors = [];
  const { patientId, doctorId, appointmentDate, appointmentTime, reason } = req.body;

  if (!patientId) errors.push('Patient ID is required');
  if (!doctorId) errors.push('Doctor ID is required');
  
  const dateValidation = validateDate(appointmentDate, 'Appointment date');
  if (!dateValidation.valid) errors.push(dateValidation.message);

  if (!appointmentTime) {
    errors.push('Appointment time is required');
  } else {
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(appointmentTime)) {
      errors.push('Invalid time format. Use HH:MM (24-hour format)');
    }
  }

  if (reason && reason.length > 500) {
    errors.push('Reason must not exceed 500 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

// Middleware: Validate vital signs
const validateVitalSigns = (req, res, next) => {
  const vitalsValidation = validateVitals(req.body);
  
  if (!vitalsValidation.valid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [vitalsValidation.message]
    });
  }

  next();
};

// Middleware: Validate prescription
const validatePrescription = (req, res, next) => {
  const errors = [];
  const { patientId, doctorId, medication, dosage, frequency, duration } = req.body;

  if (!patientId) errors.push('Patient ID is required');
  if (!doctorId) errors.push('Doctor ID is required');
  if (!medication || medication.length < 2) errors.push('Medication name is required (min 2 characters)');
  if (!dosage || dosage.length < 2) errors.push('Dosage is required');
  if (!frequency) errors.push('Frequency is required');
  if (!duration) errors.push('Duration is required');

  if (medication && medication.length > 200) {
    errors.push('Medication name must not exceed 200 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

// Middleware: Validate diagnosis
const validateDiagnosis = (req, res, next) => {
  const errors = [];
  const { patientId, doctorId, diagnosisName, diagnosisDate } = req.body;

  if (!patientId) errors.push('Patient ID is required');
  if (!doctorId) errors.push('Doctor ID is required');
  if (!diagnosisName || diagnosisName.length < 3) {
    errors.push('Diagnosis name is required (min 3 characters)');
  }

  const dateValidation = validateDate(diagnosisDate, 'Diagnosis date');
  if (!dateValidation.valid) errors.push(dateValidation.message);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

module.exports = {
  validatePatientCreation,
  validateAppointmentCreation,
  validateVitalSigns,
  validatePrescription,
  validateDiagnosis,
  validateEmail,
  validatePhone,
  validatePassword,
  validateName,
  validateBloodGroup,
  validateGender,
  sanitizeInput
};

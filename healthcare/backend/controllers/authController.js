const { supabase } = require('../config/supabase');
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');
const { sendPatientWelcome } = require('../services/emailService');
const { validateAuthData, sanitizeInput } = require('../utils/validators');

// Register new user (staff/admin)
const register = async (req, res) => {
  try {
    const { email, password, fullName, role } = req.body;

    // Comprehensive validation
    const validation = validateAuthData({ email, password, fullName }, 'register');
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Sanitize inputs
    const sanitizedEmail = sanitizeInput(email).toLowerCase();
    const sanitizedFullName = fullName ? sanitizeInput(fullName) : null;
    const sanitizedRole = role ? sanitizeInput(role).toLowerCase() : 'staff';

    // Validate role
    const validRoles = ['staff', 'admin', 'doctor', 'nurse'];
    if (!validRoles.includes(sanitizedRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be staff, admin, doctor, or nurse'
      });
    }

    // Register user with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email: sanitizedEmail,
      password,
      options: {
        data: {
          full_name: sanitizedFullName,
          role: sanitizedRole
        }
      }
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: data.user,
        session: data.session
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// Login user (staff/admin)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Comprehensive validation
    const validation = validateAuthData({ email, password }, 'login');
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Sanitize email
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Sign in with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitizedEmail,
      password
    });

    if (error) {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }

    // Get user role from profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select(`
        id,
        role_id,
        roles (
          id,
          name,
          description
        )
      `)
      .eq('id', data.user.id)
      .single();

    let userRole = 'Staff'; // Default role
    let roleId = null;

    if (!profileError && profile) {
      userRole = profile.roles?.name || 'Staff';
      roleId = profile.role_id;
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: data.user,
        session: data.session,
        role: userRole,
        roleId: roleId,
        userType: 'staff' // To differentiate from patient
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Patient login
const patientLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Comprehensive validation
    const validation = validateAuthData({ email, password }, 'login');
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Sanitize email
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Check if patient exists in patients table
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('email', sanitizedEmail)
      .single();

    if (patientError || !patient) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if password is set
    if (!patient.password_hash) {
      return res.status(400).json({
        success: false,
        message: 'Password not set. Please use the OTP sent to your email to set your password.',
        requiresPasswordSet: true
      });
    }

    // Verify password
    const bcrypt = require('bcrypt');
    const isValidPassword = await bcrypt.compare(password, patient.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // If patient has user_id, get auth session
    let session = null;
    if (patient.user_id) {
      try {
        // Sign in with Supabase Auth to get session
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: sanitizedEmail,
          password: 'Pass@123' // Default password set during patient creation
        });

        if (!authError && authData.session) {
          session = authData.session;
        }
      } catch (error) {
        console.log('Could not get auth session for patient:', error.message);
      }
    }

    // Remove sensitive data
    delete patient.password_hash;
    delete patient.password_reset_otp;
    delete patient.password_reset_expires;
    delete patient.otp_code;
    delete patient.otp_expires;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { 
        patient,
        session: session,
        role: 'Patient',
        userType: 'patient' // To differentiate from staff
      }
    });

  } catch (error) {
    console.error('Patient login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    const { isValidEmail } = require('../utils/validators');
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Valid email is required'
      });
    }

    // Sanitize email
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Send password reset email via Supabase
    const { error } = await supabase.auth.resetPasswordForEmail(sanitizedEmail, {
      redirectTo: `${process.env.FRONTEND_URL}/reset-password`
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Password reset email sent'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const { accessToken, newPassword } = req.body;

    if (!accessToken || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Access token and new password are required'
      });
    }

    // Validate password
    const { isValidPassword } = require('../utils/validators');
    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters with at least 1 letter and 1 number'
      });
    }

    // Create client with access token
    const supabaseWithToken = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      }
    );

    // Update password
    const { error } = await supabaseWithToken.auth.updateUser({
      password: newPassword
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Password reset successful'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Admin reset password for patient
const adminResetPassword = async (req, res) => {
  try {
    const { patientId } = req.body;

    // Validate patient ID
    const { isValidUUID } = require('../utils/validators');
    if (!patientId || !isValidUUID(patientId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid patient ID is required'
      });
    }

    // Get patient
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('email, first_name, last_name')
      .eq('id', patientId)
      .single();

    if (patientError || !patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Generate OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Hash OTP
    const bcrypt = require('bcrypt');
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Update patient with OTP
    const { error: updateError } = await supabase
      .from('patients')
      .update({
        password_reset_otp: hashedOtp,
        password_reset_expires: otpExpiry.toISOString()
      })
      .eq('id', patientId);

    if (updateError) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate reset code'
      });
    }

    // Send email with OTP
    const resetLink = `${process.env.FRONTEND_URL}/patient-login?reset=true`;
    const fullName = `${patient.first_name} ${patient.last_name}`;
    
    await sendPatientWelcome(fullName, patient.email, otp, resetLink);

    res.status(200).json({
      success: true,
      message: 'Password reset email sent to patient'
    });

  } catch (error) {
    console.error('Admin reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Set password with OTP (for patients)
const setPasswordWithOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Validate inputs
    const { isValidEmail, isValidPassword } = require('../utils/validators');
    
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Valid email is required'
      });
    }

    if (!otp || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Valid 6-digit OTP is required'
      });
    }

    if (!newPassword || !isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters with at least 1 letter and 1 number'
      });
    }

    // Sanitize email
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Get patient
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('email', sanitizedEmail)
      .single();

    if (patientError || !patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Check if OTP exists (either in otp_code for initial setup or password_reset_otp for reset)
    const otpHash = patient.otp_code || patient.password_reset_otp;
    const otpExpiry = patient.otp_expires || patient.password_reset_expires;

    if (!otpHash || !otpExpiry) {
      return res.status(400).json({
        success: false,
        message: 'No OTP found. Please request a new one.'
      });
    }

    if (new Date() > new Date(otpExpiry)) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    // Verify OTP
    const bcrypt = require('bcrypt');
    const isValidOtp = await bcrypt.compare(otp, otpHash);

    if (!isValidOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please check and try again.'
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear both OTP fields
    const { error: updateError } = await supabase
      .from('patients')
      .update({
        password_hash: hashedPassword,
        otp_code: null,
        otp_expires: null,
        password_reset_otp: null,
        password_reset_expires: null
      })
      .eq('id', patient.id);

    if (updateError) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update password'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Password set successfully! You can now login.'
    });

  } catch (error) {
    console.error('Set password with OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Create client with access token
    const supabaseWithToken = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      }
    );

    // Sign out
    const { error } = await supabaseWithToken.auth.signOut();

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get profile
const getProfile = async (req, res) => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Create client with access token
    const supabaseWithToken = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      }
    );

    // Get user
    const { data: { user }, error: userError } = await supabaseWithToken.auth.getUser();

    if (userError) {
      return res.status(401).json({
        success: false,
        message: userError.message
      });
    }

    res.status(200).json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get user permissions
const getPermissions = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Use the getUserPermissions function from rbacMiddleware
    const { getUserPermissions } = require('../middleware/rbacMiddleware');
    const permissions = await getUserPermissions(userId);

    if (!permissions) {
      return res.status(404).json({
        success: false,
        message: 'User permissions not found'
      });
    }

    res.status(200).json({
      success: true,
      data: permissions
    });

  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  register,
  login,
  patientLogin,
  forgotPassword,
  resetPassword,
  adminResetPassword,
  setPasswordWithOtp,
  logout,
  getProfile,
  getPermissions
};

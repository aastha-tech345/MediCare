const { supabase } = require('../config/supabase');
const { validatePatientData, sanitizeInput, isValidUUID } = require('../utils/validators');

// Get all patients
const getPatients = async (req, res) => {
  try {
    const { data: patients, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: { patients: patients || [] }
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patients'
    });
  }
};

// Get single patient by ID
const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate UUID
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      });
    }

    const { data: patient, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      data: { patient }
    });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patient'
    });
  }
};

// Get patient by user ID
const getPatientByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate UUID
    if (!isValidUUID(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    const { data: patient, error } = await supabase
      .from('patients')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    res.json({
      success: true,
      data: { patient: patient || null }
    });
  } catch (error) {
    console.error('Get patient by user ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patient'
    });
  }
};

// Create new patient
const createPatient = async (req, res) => {
  try {
    const {
      userId,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      bloodGroup,
      phone,
      email,
      address,
      city,
      state,
      postalCode,
      country,
      emergencyContactName,
      emergencyContactPhone,
      emergencyContactRelation,
      allergies,
      chronicConditions,
      currentMedications,
      insuranceProvider,
      insurancePolicyNumber
    } = req.body;

    // Comprehensive validation
    const validation = validatePatientData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Validate userId if provided
    if (userId && !isValidUUID(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Sanitize inputs
    const sanitizedData = {
      firstName: sanitizeInput(firstName),
      lastName: sanitizeInput(lastName),
      email: email ? sanitizeInput(email).toLowerCase() : null,
      phone: phone ? phone.replace(/\D/g, '') : null,
      address: address ? sanitizeInput(address) : null,
      city: city ? sanitizeInput(city) : null,
      state: state ? sanitizeInput(state) : null,
      country: country ? sanitizeInput(country) : null,
      emergencyContactName: emergencyContactName ? sanitizeInput(emergencyContactName) : null,
      emergencyContactPhone: emergencyContactPhone ? emergencyContactPhone.replace(/\D/g, '') : null,
      emergencyContactRelation: emergencyContactRelation ? sanitizeInput(emergencyContactRelation) : null,
      insuranceProvider: insuranceProvider ? sanitizeInput(insuranceProvider) : null,
      insurancePolicyNumber: insurancePolicyNumber ? sanitizeInput(insurancePolicyNumber) : null
    };

    // If an email is provided, create a Supabase auth user and generate/send OTP
    // using the service role key (requires SUPABASE_SERVICE_ROLE_KEY in env).
    const bcrypt = require('bcryptjs');
    const { sendPatientWelcome } = require('../services/emailService');

    let createdUserId = userId || null;
    let otpPlain = null;
    if (email) {
      try {
        const { createClient } = require('@supabase/supabase-js');
        
        // Verify service role key exists
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
          console.error('❌ SUPABASE_SERVICE_ROLE_KEY not found in environment variables');
          return res.status(500).json({ 
            success: false, 
            message: 'Server configuration error: Service role key not configured' 
          });
        }

        const supabaseAdmin = createClient(
          process.env.SUPABASE_URL,
          process.env.SUPABASE_SERVICE_ROLE_KEY
        );

        // Create user with a temporary default password (we will ask them to set password via OTP)
        const defaultPassword = 'Pass@123';
        const displayName = `${firstName} ${lastName}`.trim();

        console.log(`📧 Creating auth user for email: ${sanitizedData.email}`);

        // Try to create the user via admin API
        const { data: createData, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: sanitizedData.email,
          password: defaultPassword,
          email_confirm: true,
          user_metadata: { full_name: displayName }
        });

        if (createError) {
          console.warn('⚠️  Create user error:', createError.message);
          console.warn('Error details:', JSON.stringify(createError, null, 2));
          
          // If user already exists, try to fetch the user by email
          if (createError.message?.includes('already') || createError.status === 422) {
            console.log('👤 User already exists, fetching existing user...');
            try {
              const { data: existingUserData, error: fetchError } = await supabaseAdmin.auth.admin.listUsers();
              
              if (fetchError) {
                console.error('❌ Error fetching users:', fetchError);
                throw new Error(`User may already exist but cannot fetch: ${fetchError.message}`);
              }

              const existingUser = existingUserData?.users?.find(u => u.email === sanitizedData.email);
              
              if (existingUser) {
                createdUserId = existingUser.id;
                console.log(`✅ Found existing user with ID: ${createdUserId}`);
              } else {
                throw new Error(`User creation failed: ${createError.message}`);
              }
            } catch (err) {
              console.error('❌ Error handling existing user:', err.message);
              throw new Error(`Failed to handle existing user: ${err.message}`);
            }
          } else {
            throw new Error(`Auth user creation failed: ${createError.message}`);
          }
        } else {
          createdUserId = createData?.user?.id || createdUserId;
          console.log(`✅ Created auth user with ID: ${createdUserId}`);
        }

        // Ensure the profiles row exists and set role_id to the Patient role
        if (createdUserId) {
          try {
            console.log('👤 Setting up patient profile...');
            
            // Get patient role id
            const { data: role, error: roleErr } = await supabaseAdmin
              .from('roles')
              .select('id')
              .eq('name', 'Patient')
              .single();

            if (roleErr) {
              console.error('❌ Error fetching Patient role:', roleErr);
            }

            const patientRoleId = role?.id || null;

            if (patientRoleId) {
              // Upsert profile role_id
              const { error: profileError } = await supabaseAdmin
                .from('profiles')
                .upsert({ id: createdUserId, role_id: patientRoleId }, { onConflict: 'id' });
              
              if (profileError) {
                console.error('❌ Error upserting profile:', profileError);
              } else {
                console.log('✅ Profile created/updated with Patient role');
              }
            } else {
              console.warn('⚠️  Patient role not found in database');
            }
          } catch (err) {
            console.warn('⚠️  Failed to set profile role for new patient:', err.message || err);
          }
        }

      } catch (err) {
        console.error('❌ Error creating auth user for patient:', err.message || err);
        console.error('Full error:', err);
        return res.status(500).json({ 
          success: false, 
          message: 'Failed to create auth user for patient', 
          error: err.message || String(err),
          hint: 'Check backend logs for details'
        });
      }
    }

    // Generate OTP and hash it if email provided
    if (email && createdUserId) {
      otpPlain = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
    }

    const otpHash = otpPlain ? await bcrypt.hash(otpPlain, 10) : null;
    const otpExpires = otpPlain ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null; // 24 hours

    const { data: patient, error } = await supabase
      .from('patients')
      .insert([{
        user_id: createdUserId || null,
        first_name: sanitizedData.firstName,
        last_name: sanitizedData.lastName,
        date_of_birth: dateOfBirth,
        gender: gender ? gender.toLowerCase() : null,
        blood_group: bloodGroup ? bloodGroup.toUpperCase() : null,
        phone: sanitizedData.phone,
        email: sanitizedData.email,
        otp_code: otpHash, // For initial password setup
        otp_expires: otpExpires,
        password_hash: null, // Will be set when patient uses OTP
        address: sanitizedData.address,
        city: sanitizedData.city,
        state: sanitizedData.state,
        postal_code: postalCode || null,
        country: sanitizedData.country,
        emergency_contact_name: sanitizedData.emergencyContactName,
        emergency_contact_phone: sanitizedData.emergencyContactPhone,
        emergency_contact_relation: sanitizedData.emergencyContactRelation,
        allergies: allergies || null,
        chronic_conditions: chronicConditions || null,
        current_medications: currentMedications || null,
        insurance_provider: sanitizedData.insuranceProvider,
        insurance_policy_number: sanitizedData.insurancePolicyNumber
      }])
      .select()
      .single();

    if (error) throw error;

    // Send OTP email if created
    if (sanitizedData.email && createdUserId && otpPlain) {
      try {
        const name = `${sanitizedData.firstName} ${sanitizedData.lastName}`.trim() || sanitizedData.firstName;
        const resetLink = `${process.env.FRONTEND_URL}/reset-password?userId=${createdUserId}`;
        await sendPatientWelcome(name, sanitizedData.email, otpPlain, resetLink);
      } catch (err) {
        console.warn('Failed to send welcome email:', err.message || err);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: { patient, user_id: createdUserId }
    });
  } catch (error) {
    console.error('Create patient error:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    res.status(500).json({
      success: false,
      message: 'Failed to create patient',
      error: error.message || 'Unknown error'
    });
  }
};

// Update patient
const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate UUID
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      });
    }

    // Validate patient data if provided
    const validation = validatePatientData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    const updateData = { ...req.body, updated_at: new Date().toISOString() };

    // Sanitize string fields
    if (updateData.firstName) updateData.firstName = sanitizeInput(updateData.firstName);
    if (updateData.lastName) updateData.lastName = sanitizeInput(updateData.lastName);
    if (updateData.email) updateData.email = sanitizeInput(updateData.email).toLowerCase();
    if (updateData.phone) updateData.phone = updateData.phone.replace(/\D/g, '');
    if (updateData.address) updateData.address = sanitizeInput(updateData.address);
    if (updateData.city) updateData.city = sanitizeInput(updateData.city);
    if (updateData.state) updateData.state = sanitizeInput(updateData.state);
    if (updateData.gender) updateData.gender = updateData.gender.toLowerCase();
    if (updateData.bloodGroup) updateData.bloodGroup = updateData.bloodGroup.toUpperCase();

    // Convert camelCase to snake_case for database
    const dbData = {};
    Object.keys(updateData).forEach(key => {
      const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
      dbData[snakeKey] = updateData[key];
    });

    const { data: patient, error } = await supabase
      .from('patients')
      .update(dbData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: { patient }
    });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update patient'
    });
  }
};

// Delete patient
const deletePatient = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate UUID
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      });
    }

    const { error } = await supabase
      .from('patients')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete patient'
    });
  }
};

module.exports = {
  getPatients,
  getPatientById,
  getPatientByUserId,
  createPatient,
  updatePatient,
  deletePatient
};

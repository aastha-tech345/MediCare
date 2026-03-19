const { supabase } = require('../config/supabase');
const { cache } = require('../config/redis');
const { validatePrescriptionData, sanitizeInput, isValidUUID, isPositiveInteger } = require('../utils/validators');

// Create prescription
const createPrescription = async (req, res) => {
  try {
    const { 
      accessToken, 
      medicationName, 
      dosage, 
      frequency, 
      duration, 
      prescribedBy,
      prescribedDate,
      instructions,
      refills 
    } = req.body;

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Comprehensive validation
    const validation = validatePrescriptionData({ medicationName, dosage, frequency, refills, prescribedDate });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Sanitize inputs
    const sanitizedData = {
      medicationName: sanitizeInput(medicationName),
      dosage: sanitizeInput(dosage),
      frequency: sanitizeInput(frequency),
      duration: duration ? sanitizeInput(duration) : null,
      prescribedBy: prescribedBy ? sanitizeInput(prescribedBy) : null,
      instructions: instructions ? sanitizeInput(instructions) : null
    };

    const { createClient } = require('@supabase/supabase-js');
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

    const { data: { user }, error: userError } = await supabaseWithToken.auth.getUser();

    if (userError) {
      return res.status(401).json({
        success: false,
        message: userError.message
      });
    }

    const prescriptionData = {
      user_id: user.id,
      medication_name: sanitizedData.medicationName,
      dosage: sanitizedData.dosage,
      frequency: sanitizedData.frequency,
      duration: sanitizedData.duration,
      prescribed_by: sanitizedData.prescribedBy,
      prescribed_date: prescribedDate || new Date().toISOString().split('T')[0],
      instructions: sanitizedData.instructions,
      refills: refills || 0,
      status: 'active'
    };

    const { data: prescription, error: prescriptionError } = await supabaseWithToken
      .from('prescriptions')
      .insert(prescriptionData)
      .select()
      .single();

    if (prescriptionError) {
      if (prescriptionError.message.includes('does not exist') || 
          prescriptionError.message.includes('schema cache')) {
        return res.status(400).json({
          success: false,
          message: 'Prescriptions table not created yet. Please run database migrations first.',
          hint: 'Go to Supabase Dashboard → SQL Editor and run the prescriptions table migration'
        });
      }
      throw prescriptionError;
    }

    // Clear cache
    await cache.delPattern(`prescriptions:${user.id}:*`);

    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      data: { prescription }
    });

  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating prescription'
    });
  }
};

// Get prescriptions with pagination
const getPrescriptions = async (req, res) => {
  try {
    const { accessToken, page = 1, limit = 10, status } = req.body;

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Validate pagination parameters
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    if (!isPositiveInteger(pageNum) || !isPositiveInteger(limitNum)) {
      return res.status(400).json({
        success: false,
        message: 'Page and limit must be positive integers'
      });
    }

    if (limitNum > 100) {
      return res.status(400).json({
        success: false,
        message: 'Limit cannot exceed 100'
      });
    }

    // Validate status if provided
    const validStatuses = ['active', 'completed', 'cancelled', 'expired'];
    if (status && !validStatuses.includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be active, completed, cancelled, or expired'
      });
    }

    const { createClient } = require('@supabase/supabase-js');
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

    const { data: { user }, error: userError } = await supabaseWithToken.auth.getUser();

    if (userError) {
      return res.status(401).json({
        success: false,
        message: userError.message
      });
    }

    // Check cache
    const cacheKey = `prescriptions:${user.id}:${page}:${limit}:${status || 'all'}`;
    const cachedData = await cache.get(cacheKey);
    
    if (cachedData) {
      return res.status(200).json({
        success: true,
        data: cachedData,
        cached: true
      });
    }

    // Build query
    let query = supabaseWithToken
      .from('prescriptions')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id);

    if (status) {
      query = query.eq('status', status.toLowerCase());
    }

    // Pagination
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;

    const { data: prescriptions, error: prescriptionsError, count } = await query
      .order('created_at', { ascending: false })
      .order('prescribed_date', { ascending: false })
      .range(from, to);

    if (prescriptionsError) {
      if (prescriptionsError.message.includes('does not exist') || 
          prescriptionsError.message.includes('schema cache')) {
        return res.status(200).json({
          success: true,
          data: { 
            prescriptions: [], 
            pagination: { page: 1, limit, total: 0, totalPages: 0 }
          },
          message: 'Prescriptions table not created yet'
        });
      }
      throw prescriptionsError;
    }

    const totalPages = Math.ceil(count / limitNum);
    const responseData = {
      prescriptions: prescriptions || [],
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count,
        totalPages
      }
    };

    // Cache for 5 minutes
    await cache.set(cacheKey, responseData, 300);

    res.status(200).json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching prescriptions'
    });
  }
};

// Update prescription
const updatePrescription = async (req, res) => {
  try {
    const { 
      accessToken, 
      prescriptionId, 
      medicationName, 
      dosage, 
      frequency, 
      duration,
      prescribedBy,
      prescribedDate,
      instructions,
      refills,
      status 
    } = req.body;

    if (!accessToken || !prescriptionId) {
      return res.status(400).json({
        success: false,
        message: 'Access token and prescription ID required'
      });
    }

    // Validate prescription ID
    if (!isValidUUID(prescriptionId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid prescription ID format'
      });
    }

    // Validate prescription data if provided
    if (medicationName || dosage || frequency) {
      const validation = validatePrescriptionData({ 
        medicationName: medicationName || 'Valid Med', 
        dosage: dosage || '1mg', 
        frequency: frequency || 'daily',
        refills,
        prescribedDate 
      });
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validation.errors
        });
      }
    }

    // Validate status
    const validStatuses = ['active', 'completed', 'cancelled', 'expired'];
    if (status && !validStatuses.includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be active, completed, cancelled, or expired'
      });
    }

    const { createClient } = require('@supabase/supabase-js');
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

    const { data: { user }, error: userError } = await supabaseWithToken.auth.getUser();

    if (userError) {
      return res.status(401).json({
        success: false,
        message: userError.message
      });
    }

    const updateData = {
      medication_name: medicationName ? sanitizeInput(medicationName) : undefined,
      dosage: dosage ? sanitizeInput(dosage) : undefined,
      frequency: frequency ? sanitizeInput(frequency) : undefined,
      duration: duration ? sanitizeInput(duration) : undefined,
      prescribed_by: prescribedBy ? sanitizeInput(prescribedBy) : undefined,
      prescribed_date: prescribedDate,
      instructions: instructions ? sanitizeInput(instructions) : undefined,
      refills: refills,
      status: status ? status.toLowerCase() : undefined,
      updated_at: new Date().toISOString()
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    const { data: prescription, error: updateError } = await supabaseWithToken
      .from('prescriptions')
      .update(updateData)
      .eq('id', prescriptionId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    // Clear cache
    await cache.delPattern(`prescriptions:${user.id}:*`);

    res.status(200).json({
      success: true,
      message: 'Prescription updated successfully',
      data: { prescription }
    });

  } catch (error) {
    console.error('Update prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating prescription'
    });
  }
};

// Delete prescription
const deletePrescription = async (req, res) => {
  try {
    const { accessToken, prescriptionId } = req.body;

    if (!accessToken || !prescriptionId) {
      return res.status(400).json({
        success: false,
        message: 'Access token and prescription ID required'
      });
    }

    // Validate prescription ID
    if (!isValidUUID(prescriptionId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid prescription ID format'
      });
    }

    const { createClient } = require('@supabase/supabase-js');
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

    const { data: { user }, error: userError } = await supabaseWithToken.auth.getUser();

    if (userError) {
      return res.status(401).json({
        success: false,
        message: userError.message
      });
    }

    const { error: deleteError } = await supabaseWithToken
      .from('prescriptions')
      .delete()
      .eq('id', prescriptionId)
      .eq('user_id', user.id);

    if (deleteError) {
      throw deleteError;
    }

    // Clear cache
    await cache.delPattern(`prescriptions:${user.id}:*`);

    res.status(200).json({
      success: true,
      message: 'Prescription deleted successfully'
    });

  } catch (error) {
    console.error('Delete prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting prescription'
    });
  }
};

module.exports = {
  createPrescription,
  getPrescriptions,
  updatePrescription,
  deletePrescription
};

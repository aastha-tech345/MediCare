const { supabase } = require('../config/supabase');
const { validateDiagnosisData, sanitizeInput, isValidUUID } = require('../utils/validators');

// Get all diagnosis for a patient
const getDiagnosisByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Validate patient ID
    if (!isValidUUID(patientId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      });
    }

    const { data: diagnosis, error } = await supabase
      .from('patient_diagnosis')
      .select(`
        *,
        patients (
          first_name,
          last_name
        )
      `)
      .eq('patient_id', patientId)
      .order('diagnosed_date', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: { diagnosis: diagnosis || [] }
    });
  } catch (error) {
    console.error('Get diagnosis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch diagnosis'
    });
  }
};

// Get single diagnosis record
const getDiagnosisById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate diagnosis ID
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid diagnosis ID format'
      });
    }

    const { data: diagnosis, error } = await supabase
      .from('patient_diagnosis')
      .select(`
        *,
        patients (
          first_name,
          last_name
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!diagnosis) {
      return res.status(404).json({
        success: false,
        message: 'Diagnosis not found'
      });
    }

    res.json({
      success: true,
      data: { diagnosis }
    });
  } catch (error) {
    console.error('Get diagnosis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch diagnosis'
    });
  }
};

// Create new diagnosis
const createDiagnosis = async (req, res) => {
  try {
    const {
      patientId,
      doctorId,
      appointmentId,
      diagnosisCode,
      diagnosisName,
      diagnosisType,
      severity,
      status,
      symptoms,
      clinicalNotes,
      treatmentPlan,
      followUpRequired,
      followUpDate,
      diagnosedDate
    } = req.body;

    // Validate patient ID
    if (!patientId || !isValidUUID(patientId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid patient ID is required'
      });
    }

    // Comprehensive validation
    const validation = validateDiagnosisData({ diagnosisCode, diagnosisName, diagnosedDate, severity });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    // Validate optional IDs
    if (doctorId && !isValidUUID(doctorId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID format'
      });
    }

    if (appointmentId && !isValidUUID(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID format'
      });
    }

    // Validate status
    const validStatuses = ['active', 'resolved', 'chronic', 'under observation'];
    if (status && !validStatuses.includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be active, resolved, chronic, or under observation'
      });
    }

    // Sanitize inputs
    const sanitizedData = {
      diagnosisCode: sanitizeInput(diagnosisCode),
      diagnosisName: sanitizeInput(diagnosisName),
      diagnosisType: diagnosisType ? sanitizeInput(diagnosisType) : null,
      symptoms: symptoms ? sanitizeInput(symptoms) : null,
      clinicalNotes: clinicalNotes ? sanitizeInput(clinicalNotes) : null,
      treatmentPlan: treatmentPlan ? sanitizeInput(treatmentPlan) : null
    };

    const { data: diagnosis, error } = await supabase
      .from('patient_diagnosis')
      .insert([{
        patient_id: patientId,
        doctor_id: doctorId || null,
        appointment_id: appointmentId || null,
        diagnosis_code: sanitizedData.diagnosisCode,
        diagnosis_name: sanitizedData.diagnosisName,
        diagnosis_type: sanitizedData.diagnosisType,
        severity: severity ? severity.toLowerCase() : null,
        status: status ? status.toLowerCase() : 'active',
        symptoms: sanitizedData.symptoms,
        clinical_notes: sanitizedData.clinicalNotes,
        treatment_plan: sanitizedData.treatmentPlan,
        follow_up_required: followUpRequired || false,
        follow_up_date: followUpDate || null,
        diagnosed_date: diagnosedDate || new Date().toISOString().split('T')[0]
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Diagnosis created successfully',
      data: { diagnosis }
    });
  } catch (error) {
    console.error('Create diagnosis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create diagnosis'
    });
  }
};

// Update diagnosis
const updateDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate diagnosis ID
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid diagnosis ID format'
      });
    }

    // Validate diagnosis data if provided
    const validation = validateDiagnosisData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }

    const updateData = { ...req.body, updated_at: new Date().toISOString() };

    // Sanitize string fields
    if (updateData.diagnosisCode) updateData.diagnosisCode = sanitizeInput(updateData.diagnosisCode);
    if (updateData.diagnosisName) updateData.diagnosisName = sanitizeInput(updateData.diagnosisName);
    if (updateData.diagnosisType) updateData.diagnosisType = sanitizeInput(updateData.diagnosisType);
    if (updateData.symptoms) updateData.symptoms = sanitizeInput(updateData.symptoms);
    if (updateData.clinicalNotes) updateData.clinicalNotes = sanitizeInput(updateData.clinicalNotes);
    if (updateData.treatmentPlan) updateData.treatmentPlan = sanitizeInput(updateData.treatmentPlan);
    if (updateData.severity) updateData.severity = updateData.severity.toLowerCase();
    if (updateData.status) updateData.status = updateData.status.toLowerCase();

    // Convert camelCase to snake_case
    const dbData = {};
    Object.keys(updateData).forEach(key => {
      const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
      dbData[snakeKey] = updateData[key];
    });

    const { data: diagnosis, error } = await supabase
      .from('patient_diagnosis')
      .update(dbData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (!diagnosis) {
      return res.status(404).json({
        success: false,
        message: 'Diagnosis not found'
      });
    }

    res.json({
      success: true,
      message: 'Diagnosis updated successfully',
      data: { diagnosis }
    });
  } catch (error) {
    console.error('Update diagnosis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update diagnosis'
    });
  }
};

// Delete diagnosis
const deleteDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate diagnosis ID
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid diagnosis ID format'
      });
    }

    const { error } = await supabase
      .from('patient_diagnosis')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Diagnosis deleted successfully'
    });
  } catch (error) {
    console.error('Delete diagnosis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete diagnosis'
    });
  }
};

module.exports = {
  getDiagnosisByPatient,
  getDiagnosisById,
  createDiagnosis,
  updateDiagnosis,
  deleteDiagnosis
};

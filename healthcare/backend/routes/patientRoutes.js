const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatientById,
  getPatientByUserId,
  createPatient,
  updatePatient,
  deletePatient
} = require('../controllers/patientController');

const { 
  authenticate, 
  checkPermission, 
  checkOwnDataAccess,
  auditLog 
} = require('../middleware/rbacMiddleware');

const { 
  validatePatientCreation 
} = require('../middleware/validationMiddleware');

const {
  hipaaAuditLog,
  sanitizeResponse
} = require('../middleware/hipaaMiddleware');

// All routes require authentication
router.use(authenticate);

// Patient routes with RBAC and HIPAA compliance
router.get(
  '/', 
  checkPermission('Patients', 'view'),
  hipaaAuditLog('VIEW_ALL', 'patients'),
  sanitizeResponse(['password_hash', 'otp_code', 'otp_expires']),
  getPatients
);

router.get(
  '/:id', 
  checkPermission('Patients', 'view'),
  checkOwnDataAccess('Patients'),
  hipaaAuditLog('VIEW_ONE', 'patient'),
  sanitizeResponse(['password_hash', 'otp_code', 'otp_expires']),
  getPatientById
);

router.get(
  '/user/:userId', 
  checkPermission('Patients', 'view'),
  hipaaAuditLog('VIEW_BY_USER', 'patient'),
  sanitizeResponse(['password_hash', 'otp_code', 'otp_expires']),
  getPatientByUserId
);

router.post(
  '/', 
  checkPermission('Patients', 'edit'),
  validatePatientCreation,
  hipaaAuditLog('CREATE', 'patient'),
  createPatient
);

router.put(
  '/:id', 
  checkPermission('Patients', 'edit'),
  checkOwnDataAccess('Patients'),
  hipaaAuditLog('UPDATE', 'patient'),
  updatePatient
);

router.delete(
  '/:id', 
  checkPermission('Patients', 'delete'),
  hipaaAuditLog('DELETE', 'patient'),
  deletePatient
);

module.exports = router;

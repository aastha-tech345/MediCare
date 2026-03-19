const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/authController');

const { authenticate } = require('../middleware/rbacMiddleware');

// Auth routes
router.post('/register', register);
router.post('/login', login);
router.post('/patient-login', patientLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/admin-reset-password', adminResetPassword);
router.post('/set-password-otp', setPasswordWithOtp);
router.post('/logout', logout);
router.post('/profile', getProfile);

// Protected routes
router.get('/permissions', authenticate, getPermissions);

module.exports = router;

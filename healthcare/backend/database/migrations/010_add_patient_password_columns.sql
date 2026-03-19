-- Add password and OTP columns to patients table
ALTER TABLE IF EXISTS patients
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS otp_code TEXT,
  ADD COLUMN IF NOT EXISTS otp_expires TIMESTAMP WITH TIME ZONE;

-- Index for otp_expires for cleanup queries
CREATE INDEX IF NOT EXISTS idx_patients_otp_expires ON patients(otp_expires);

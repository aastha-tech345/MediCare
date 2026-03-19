-- Blood Bank Management System - Complete Database Schema
-- Run this migration to create all blood bank tables

-- ============================================
-- 1. BLOOD DONORS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_donors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Personal Information
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20),
  blood_type VARCHAR(5) NOT NULL, -- A+, A-, B+, B-, AB+, AB-, O+, O-
  
  -- Contact Information
  email VARCHAR(255),
  phone VARCHAR(20) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  country VARCHAR(100),
  
  -- Medical Information
  weight DECIMAL(5,2), -- in kg
  height DECIMAL(5,2), -- in cm
  medical_conditions TEXT,
  medications TEXT,
  allergies TEXT,
  
  -- Donor Status
  is_eligible BOOLEAN DEFAULT true,
  last_donation_date DATE,
  total_donations INTEGER DEFAULT 0,
  donor_status VARCHAR(20) DEFAULT 'active', -- active, inactive, blacklisted
  
  -- Emergency Contact
  emergency_contact_name VARCHAR(200),
  emergency_contact_phone VARCHAR(20),
  emergency_contact_relation VARCHAR(50),
  
  -- System Fields
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  
  CONSTRAINT valid_blood_type CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'))
);

-- ============================================
-- 2. DONOR HEALTH SCREENING TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS donor_health_screening (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_id UUID NOT NULL REFERENCES blood_donors(id) ON DELETE CASCADE,
  
  -- Vital Signs
  hemoglobin_level DECIMAL(4,2), -- g/dL
  blood_pressure_systolic INTEGER,
  blood_pressure_diastolic INTEGER,
  pulse_rate INTEGER,
  temperature DECIMAL(4,2), -- Celsius
  weight DECIMAL(5,2), -- kg
  
  -- Health Questions
  feeling_well BOOLEAN,
  recent_illness BOOLEAN,
  recent_medication BOOLEAN,
  recent_vaccination BOOLEAN,
  recent_travel BOOLEAN,
  recent_tattoo_piercing BOOLEAN,
  pregnant BOOLEAN,
  
  -- Screening Result
  is_eligible BOOLEAN NOT NULL,
  rejection_reason TEXT,
  notes TEXT,
  
  -- System Fields
  screening_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  screened_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 3. BLOOD DONATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_id UUID NOT NULL REFERENCES blood_donors(id) ON DELETE CASCADE,
  
  -- Donation Details
  donation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  donation_time TIME NOT NULL DEFAULT CURRENT_TIME,
  blood_type VARCHAR(5) NOT NULL,
  volume_collected DECIMAL(6,2) NOT NULL, -- in ml
  donation_type VARCHAR(50) DEFAULT 'whole_blood', -- whole_blood, plasma, platelets
  
  -- Collection Information
  collection_site VARCHAR(200),
  collection_bag_number VARCHAR(50) UNIQUE,
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, processed
  rejection_reason TEXT,
  
  -- Testing
  tested BOOLEAN DEFAULT false,
  test_date DATE,
  test_results JSONB, -- Store test results as JSON
  
  -- Processing
  processed BOOLEAN DEFAULT false,
  processing_date DATE,
  components_separated BOOLEAN DEFAULT false,
  
  -- System Fields
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  
  CONSTRAINT valid_blood_type CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'rejected', 'processed'))
);

-- ============================================
-- 4. BLOOD INVENTORY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donation_id UUID REFERENCES blood_donations(id) ON DELETE SET NULL,
  
  -- Blood Unit Information
  unit_number VARCHAR(50) UNIQUE NOT NULL,
  blood_type VARCHAR(5) NOT NULL,
  component_type VARCHAR(50) NOT NULL, -- whole_blood, rbc, plasma, platelets, cryoprecipitate
  volume DECIMAL(6,2) NOT NULL, -- in ml
  
  -- Dates
  collection_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  
  -- Storage
  storage_location VARCHAR(100),
  storage_temperature DECIMAL(4,2), -- Celsius
  
  -- Status
  status VARCHAR(20) DEFAULT 'available', -- available, reserved, used, expired, discarded
  reserved_for UUID REFERENCES patients(id),
  
  -- Quality
  quality_check_passed BOOLEAN DEFAULT true,
  quality_notes TEXT,
  
  -- System Fields
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  
  CONSTRAINT valid_blood_type CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  CONSTRAINT valid_component CHECK (component_type IN ('whole_blood', 'rbc', 'plasma', 'platelets', 'cryoprecipitate')),
  CONSTRAINT valid_status CHECK (status IN ('available', 'reserved', 'used', 'expired', 'discarded'))
);

-- ============================================
-- 5. BLOOD REQUESTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Request Information
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES auth.users(id), -- Doctor
  
  -- Blood Requirements
  blood_type VARCHAR(5) NOT NULL,
  component_type VARCHAR(50) NOT NULL,
  units_required INTEGER NOT NULL DEFAULT 1,
  volume_required DECIMAL(6,2), -- in ml
  
  -- Request Details
  urgency_level VARCHAR(20) DEFAULT 'routine', -- routine, urgent, emergency
  reason TEXT NOT NULL,
  diagnosis TEXT,
  required_by_date DATE,
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, fulfilled, cancelled
  approved_by UUID REFERENCES auth.users(id),
  approval_date TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  
  -- Fulfillment
  fulfilled_date TIMESTAMP WITH TIME ZONE,
  fulfilled_by UUID REFERENCES auth.users(id),
  
  -- Notes
  notes TEXT,
  
  -- System Fields
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_blood_type CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  CONSTRAINT valid_component CHECK (component_type IN ('whole_blood', 'rbc', 'plasma', 'platelets', 'cryoprecipitate')),
  CONSTRAINT valid_urgency CHECK (urgency_level IN ('routine', 'urgent', 'emergency')),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled', 'cancelled'))
);

-- ============================================
-- 6. BLOOD ALLOCATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_allocations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Allocation Information
  request_id UUID NOT NULL REFERENCES blood_requests(id) ON DELETE CASCADE,
  inventory_id UUID NOT NULL REFERENCES blood_inventory(id) ON DELETE CASCADE,
  
  -- Allocation Details
  allocated_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  allocated_by UUID REFERENCES auth.users(id),
  
  -- Cross-matching
  cross_match_performed BOOLEAN DEFAULT false,
  cross_match_date TIMESTAMP WITH TIME ZONE,
  cross_match_result VARCHAR(20), -- compatible, incompatible
  cross_match_notes TEXT,
  
  -- Status
  status VARCHAR(20) DEFAULT 'allocated', -- allocated, issued, returned, cancelled
  issued_date TIMESTAMP WITH TIME ZONE,
  issued_by UUID REFERENCES auth.users(id),
  
  -- System Fields
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_cross_match CHECK (cross_match_result IN ('compatible', 'incompatible', NULL)),
  CONSTRAINT valid_status CHECK (status IN ('allocated', 'issued', 'returned', 'cancelled'))
);

-- ============================================
-- 7. BLOOD TRANSFUSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_transfusions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Transfusion Information
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  allocation_id UUID NOT NULL REFERENCES blood_allocations(id) ON DELETE CASCADE,
  inventory_id UUID NOT NULL REFERENCES blood_inventory(id) ON DELETE CASCADE,
  
  -- Transfusion Details
  transfusion_date DATE NOT NULL DEFAULT CURRENT_DATE,
  transfusion_start_time TIME NOT NULL,
  transfusion_end_time TIME,
  
  -- Medical Staff
  doctor_id UUID NOT NULL REFERENCES auth.users(id),
  nurse_id UUID REFERENCES auth.users(id),
  
  -- Pre-Transfusion
  pre_transfusion_vitals JSONB, -- BP, pulse, temp, etc.
  consent_obtained BOOLEAN DEFAULT false,
  
  -- During Transfusion
  volume_transfused DECIMAL(6,2), -- in ml
  transfusion_rate DECIMAL(6,2), -- ml/hour
  
  -- Post-Transfusion
  post_transfusion_vitals JSONB,
  
  -- Reactions
  adverse_reaction BOOLEAN DEFAULT false,
  reaction_type VARCHAR(100),
  reaction_severity VARCHAR(20), -- mild, moderate, severe
  reaction_details TEXT,
  reaction_management TEXT,
  
  -- Outcome
  transfusion_status VARCHAR(20) DEFAULT 'completed', -- completed, stopped, partial
  outcome VARCHAR(20), -- successful, unsuccessful
  notes TEXT,
  
  -- System Fields
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  
  CONSTRAINT valid_reaction_severity CHECK (reaction_severity IN ('mild', 'moderate', 'severe', NULL)),
  CONSTRAINT valid_transfusion_status CHECK (transfusion_status IN ('completed', 'stopped', 'partial')),
  CONSTRAINT valid_outcome CHECK (outcome IN ('successful', 'unsuccessful', NULL))
);

-- ============================================
-- 8. BLOOD COMPATIBILITY TABLE (Reference Data)
-- ============================================
CREATE TABLE IF NOT EXISTS blood_compatibility (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_blood_type VARCHAR(5) NOT NULL,
  recipient_blood_type VARCHAR(5) NOT NULL,
  is_compatible BOOLEAN NOT NULL,
  
  CONSTRAINT valid_donor_type CHECK (donor_blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  CONSTRAINT valid_recipient_type CHECK (recipient_blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  CONSTRAINT unique_compatibility UNIQUE (donor_blood_type, recipient_blood_type)
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Blood Donors
CREATE INDEX idx_blood_donors_blood_type ON blood_donors(blood_type);
CREATE INDEX idx_blood_donors_email ON blood_donors(email);
CREATE INDEX idx_blood_donors_phone ON blood_donors(phone);
CREATE INDEX idx_blood_donors_status ON blood_donors(donor_status);
CREATE INDEX idx_blood_donors_eligible ON blood_donors(is_eligible);

-- Donations
CREATE INDEX idx_blood_donations_donor ON blood_donations(donor_id);
CREATE INDEX idx_blood_donations_date ON blood_donations(donation_date);
CREATE INDEX idx_blood_donations_status ON blood_donations(status);
CREATE INDEX idx_blood_donations_blood_type ON blood_donations(blood_type);

-- Inventory
CREATE INDEX idx_blood_inventory_blood_type ON blood_inventory(blood_type);
CREATE INDEX idx_blood_inventory_component ON blood_inventory(component_type);
CREATE INDEX idx_blood_inventory_status ON blood_inventory(status);
CREATE INDEX idx_blood_inventory_expiry ON blood_inventory(expiry_date);
CREATE INDEX idx_blood_inventory_unit_number ON blood_inventory(unit_number);

-- Requests
CREATE INDEX idx_blood_requests_patient ON blood_requests(patient_id);
CREATE INDEX idx_blood_requests_doctor ON blood_requests(requested_by);
CREATE INDEX idx_blood_requests_status ON blood_requests(status);
CREATE INDEX idx_blood_requests_urgency ON blood_requests(urgency_level);
CREATE INDEX idx_blood_requests_blood_type ON blood_requests(blood_type);

-- Allocations
CREATE INDEX idx_blood_allocations_request ON blood_allocations(request_id);
CREATE INDEX idx_blood_allocations_inventory ON blood_allocations(inventory_id);
CREATE INDEX idx_blood_allocations_status ON blood_allocations(status);

-- Transfusions
CREATE INDEX idx_blood_transfusions_patient ON blood_transfusions(patient_id);
CREATE INDEX idx_blood_transfusions_doctor ON blood_transfusions(doctor_id);
CREATE INDEX idx_blood_transfusions_date ON blood_transfusions(transfusion_date);
CREATE INDEX idx_blood_transfusions_reaction ON blood_transfusions(adverse_reaction);

-- ============================================
-- INSERT BLOOD COMPATIBILITY DATA
-- ============================================
INSERT INTO blood_compatibility (donor_blood_type, recipient_blood_type, is_compatible) VALUES
-- O- (Universal Donor)
('O-', 'O-', true), ('O-', 'O+', true), ('O-', 'A-', true), ('O-', 'A+', true),
('O-', 'B-', true), ('O-', 'B+', true), ('O-', 'AB-', true), ('O-', 'AB+', true),

-- O+
('O+', 'O+', true), ('O+', 'A+', true), ('O+', 'B+', true), ('O+', 'AB+', true),
('O+', 'O-', false), ('O+', 'A-', false), ('O+', 'B-', false), ('O+', 'AB-', false),

-- A-
('A-', 'A-', true), ('A-', 'A+', true), ('A-', 'AB-', true), ('A-', 'AB+', true),
('A-', 'O-', false), ('A-', 'O+', false), ('A-', 'B-', false), ('A-', 'B+', false),

-- A+
('A+', 'A+', true), ('A+', 'AB+', true),
('A+', 'O-', false), ('A+', 'O+', false), ('A+', 'A-', false), ('A+', 'B-', false), ('A+', 'B+', false), ('A+', 'AB-', false),

-- B-
('B-', 'B-', true), ('B-', 'B+', true), ('B-', 'AB-', true), ('B-', 'AB+', true),
('B-', 'O-', false), ('B-', 'O+', false), ('B-', 'A-', false), ('B-', 'A+', false),

-- B+
('B+', 'B+', true), ('B+', 'AB+', true),
('B+', 'O-', false), ('B+', 'O+', false), ('B+', 'A-', false), ('B+', 'A+', false), ('B+', 'B-', false), ('B+', 'AB-', false),

-- AB-
('AB-', 'AB-', true), ('AB-', 'AB+', true),
('AB-', 'O-', false), ('AB-', 'O+', false), ('AB-', 'A-', false), ('AB-', 'A+', false), ('AB-', 'B-', false), ('AB-', 'B+', false),

-- AB+ (Universal Recipient - can only donate to AB+)
('AB+', 'AB+', true),
('AB+', 'O-', false), ('AB+', 'O+', false), ('AB+', 'A-', false), ('AB+', 'A+', false), 
('AB+', 'B-', false), ('AB+', 'B+', false), ('AB+', 'AB-', false)
ON CONFLICT (donor_blood_type, recipient_blood_type) DO NOTHING;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE blood_donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE donor_health_screening ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_transfusions ENABLE ROW LEVEL SECURITY;

-- Blood Bank Staff and Admins can view all
CREATE POLICY "Blood bank staff can view all donors" ON blood_donors
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      JOIN roles ON profiles.role_id = roles.id
      WHERE profiles.id = auth.uid()
      AND roles.name IN ('Admin', 'Blood Bank Staff', 'Doctor', 'Nurse')
    )
  );

-- Similar policies for other tables...
-- (Add more RLS policies as needed)

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_blood_donors_updated_at BEFORE UPDATE ON blood_donors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_donations_updated_at BEFORE UPDATE ON blood_donations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_inventory_updated_at BEFORE UPDATE ON blood_inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_requests_updated_at BEFORE UPDATE ON blood_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_allocations_updated_at BEFORE UPDATE ON blood_allocations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_transfusions_updated_at BEFORE UPDATE ON blood_transfusions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT ON TABLE blood_donors IS 'Stores information about blood donors';
COMMENT ON TABLE donor_health_screening IS 'Pre-donation health screening records';
COMMENT ON TABLE blood_donations IS 'Records of blood donation events';
COMMENT ON TABLE blood_inventory IS 'Current blood inventory with expiry tracking';
COMMENT ON TABLE blood_requests IS 'Blood requests from doctors for patients';
COMMENT ON TABLE blood_allocations IS 'Links requests to inventory units';
COMMENT ON TABLE blood_transfusions IS 'Records of blood transfusions performed';
COMMENT ON TABLE blood_compatibility IS 'Blood type compatibility reference data';

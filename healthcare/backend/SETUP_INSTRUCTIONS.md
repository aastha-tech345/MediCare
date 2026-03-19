# Healthcare System Setup Instructions

## Initial Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the backend directory with:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
FRONTEND_URL=http://localhost:3000
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
EMAIL_FROM=noreply@medicare.com
EMAIL_TO=admin@medicare.com
```

### 3. Run Database Migrations
```bash
npm run migrate
```

This will create all necessary tables:
- profiles
- appointments
- prescriptions
- lab_reports
- roles
- permissions
- patients
- patient_vitals
- patient_diagnosis

### 4. Setup Roles and Permissions (IMPORTANT!)
```bash
npm run setup-roles
```

This script will:
- Create default roles (Admin, Doctor, Nurse, Staff, Patient)
- Set up permissions for each role
- Assign default "Staff" role to existing users without roles
- Auto-create profiles for users who don't have one

**Default Roles Created:**
- **Admin**: Full system access
- **Doctor**: Medical staff with patient access
- **Nurse**: Nursing staff with limited access
- **Staff**: Administrative staff (default role)
- **Patient**: Patient with own data access

### 5. Start the Server
```bash
npm run dev
```

## Troubleshooting

### Error: "User permissions not found"

This error occurs when:
1. The roles and permissions tables are not set up
2. A user doesn't have a profile with a role assigned

**Solution:**
```bash
npm run setup-roles
```

This will automatically:
- Create missing profiles
- Assign default Staff role to users without roles
- Set up all necessary permissions

### Making a User an Admin

1. Get the user's ID from Supabase Auth
2. Get the Admin role ID from the `roles` table
3. Update the user's profile:

```sql
UPDATE profiles 
SET role_id = (SELECT id FROM roles WHERE name = 'Admin')
WHERE id = 'user_id_here';
```

Or use Supabase Dashboard:
1. Go to Table Editor → profiles
2. Find the user's row
3. Update the `role_id` column to the Admin role ID

### Creating a New Patient

Patients can be created through:
1. **Admin/Staff Interface**: Use the "Add Patient" form
2. **API**: POST to `/api/patients` with required data

When creating a patient:
- An auth user is automatically created (if email provided)
- A profile is created with Patient role
- An OTP is sent to the patient's email for password setup

## Permission System

### Permission Levels
- **can_view**: Can view the section
- **can_edit**: Can create and update records
- **can_delete**: Can delete records
- **is_own**: Can only access own data (for Patients)

### Sections
- Dashboard
- Appointments
- Prescriptions
- Patients
- Vitals
- Diagnosis
- Roles
- Permissions
- Reports

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new staff/admin
- POST `/api/auth/login` - Staff/admin login
- POST `/api/auth/patient-login` - Patient login
- POST `/api/auth/logout` - Logout

### Patients
- GET `/api/patients` - List all patients (requires permission)
- GET `/api/patients/:id` - Get patient by ID
- POST `/api/patients` - Create new patient (requires permission)
- PUT `/api/patients/:id` - Update patient
- DELETE `/api/patients/:id` - Delete patient

### Appointments
- GET `/api/appointments/list` - Get user's appointments
- POST `/api/appointments/create` - Create appointment
- POST `/api/appointments/update` - Update appointment
- POST `/api/appointments/delete` - Delete appointment

### Prescriptions
- POST `/api/prescriptions/list` - Get prescriptions (with pagination)
- POST `/api/prescriptions/create` - Create prescription
- POST `/api/prescriptions/update` - Update prescription
- POST `/api/prescriptions/delete` - Delete prescription

## Security Features

### HIPAA Compliance
- All patient data access is logged
- Audit trails for all operations
- Sensitive data is sanitized in responses
- Role-based access control (RBAC)

### Data Protection
- Passwords are hashed with bcrypt
- OTPs are hashed before storage
- Sensitive fields are excluded from API responses
- Input validation on all endpoints

## Development

### Running Migrations
```bash
npm run migrate
```

### Setting Up Roles (Run after migrations)
```bash
npm run setup-roles
```

### Starting Development Server
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## Production Deployment

1. Set environment variables on your hosting platform
2. Run migrations: `npm run migrate`
3. Setup roles: `npm run setup-roles`
4. Start server: `npm start`

## Support

For issues or questions:
1. Check the error logs in the console
2. Verify all environment variables are set
3. Ensure database migrations have run
4. Confirm roles and permissions are set up
5. Check Supabase dashboard for data integrity

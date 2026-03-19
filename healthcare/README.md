# 🏥 Healthcare Management System

A comprehensive healthcare management system with role-based access control, HIPAA compliance, and real-time data management.

---

## ⚠️ IMPORTANT: Fix RLS Error First!

If you're getting **"User permissions not found"** error:

👉 **Quick Fix (2 min):** Read `QUICK_FIX_NOW.md`  
👉 **Visual Guide:** Read `VISUAL_FIX_GUIDE.md`  
👉 **Detailed Fix:** Read `FIX_RLS_ERROR.md`

This is a one-time setup to fix Supabase Row Level Security policies.

---

## 🚀 Quick Start

### 1. Start Backend
```bash
cd healthcare/backend
npm run dev
```

### 2. Start Frontend (New Terminal)
```bash
cd healthcare/frontend
npm run dev
```

### 3. Open Browser
http://localhost:3000

---

## ✨ Features

### 🎯 Core Features
- ✅ Dynamic Dashboard with live data
- ✅ Patient Management
- ✅ Appointment Scheduling
- ✅ Prescription Tracking
- ✅ Vital Signs Monitoring
- ✅ Diagnosis Management
- ✅ Role-Based Access Control (RBAC)
- ✅ HIPAA Compliance
- ✅ Auto-refresh every 30 seconds

### 🎨 UI/UX Features
- ✅ Animated landing page
- ✅ Mobile responsive design
- ✅ Dark/Light theme support
- ✅ Multi-language support (EN/ES)
- ✅ Real-time notifications
- ✅ Progress indicators
- ✅ Interactive charts

### 🔐 Security Features
- ✅ JWT Authentication
- ✅ Password hashing (bcrypt)
- ✅ Input validation & sanitization
- ✅ HIPAA audit logging
- ✅ Role-based permissions
- ✅ Secure data transmission

---

## 📋 System Requirements

- Node.js 18+ 
- npm or yarn
- Supabase account
- Email account (for notifications)

---

## 🛠️ Installation

### First Time Setup

1. **Clone and Install**
   ```bash
   cd healthcare/backend
   npm install
   
   cd ../frontend
   npm install
   ```

2. **Configure Environment**
   
   Create `backend/.env`:
   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   FRONTEND_URL=http://localhost:3000
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   EMAIL_FROM=noreply@medicare.com
   EMAIL_TO=admin@medicare.com
   ```

3. **Setup Database**
   ```bash
   cd healthcare/backend
   npm run migrate
   npm run setup-roles
   ```

4. **Start Servers**
   ```bash
   # Terminal 1
   npm run dev
   
   # Terminal 2 (in frontend folder)
   cd ../frontend
   npm run dev
   ```

---

## 👥 User Roles

| Role | Description | Permissions |
|------|-------------|-------------|
| **Admin** | Full system access | All sections: view, edit, delete |
| **Doctor** | Medical staff | Patients, Appointments, Prescriptions, Vitals, Diagnosis |
| **Nurse** | Nursing staff | Patients, Appointments, Vitals (limited) |
| **Staff** | Administrative | Appointments, Patients (view/edit) |
| **Patient** | Patient access | Own data only (view) |

---

## 📁 Project Structure

```
healthcare/
├── backend/
│   ├── controllers/      # Business logic
│   ├── middleware/       # RBAC, HIPAA, validation
│   ├── routes/          # API endpoints
│   ├── scripts/         # Setup & migration scripts
│   ├── config/          # Database & Redis config
│   └── services/        # Email & external services
├── frontend/
│   ├── app/            # Next.js pages
│   ├── components/     # React components
│   ├── lib/            # API & utilities
│   ├── hooks/          # Custom React hooks
│   └── contexts/       # React contexts
└── docs/               # Documentation
```

---

## 🔧 Available Scripts

### Backend
```bash
npm run dev          # Start development server
npm run migrate      # Run database migrations
npm run setup-roles  # Setup roles & permissions
npm run quick-setup  # Complete setup (migrations + roles)
```

### Frontend
```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run start  # Start production server
```

---

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Staff/admin login
- `POST /api/auth/patient-login` - Patient login
- `POST /api/auth/logout` - Logout

### Patients
- `GET /api/patients` - List all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Appointments
- `POST /api/appointments/list` - Get appointments
- `POST /api/appointments/create` - Create appointment
- `POST /api/appointments/update` - Update appointment
- `POST /api/appointments/delete` - Delete appointment

### Prescriptions
- `POST /api/prescriptions/list` - Get prescriptions
- `POST /api/prescriptions/create` - Create prescription
- `POST /api/prescriptions/update` - Update prescription
- `POST /api/prescriptions/delete` - Delete prescription

---

## 🐛 Troubleshooting

### Permission Error
```bash
cd healthcare/backend
npm run setup-roles
```

### Cache Error
```bash
cd healthcare/frontend
rm -rf .next
npm run dev
```

### Complete Reset
```bash
# Backend
cd healthcare/backend
npm run quick-setup
npm run dev

# Frontend
cd healthcare/frontend
rm -rf .next
npm run dev
```

---

## 📚 Documentation

- `FINAL_START_GUIDE.md` - Quick start guide
- `COMPLETE_FIX.md` - All fixes explained
- `START_SERVERS.md` - Detailed startup
- `COMMANDS.md` - Command reference
- `backend/SETUP_INSTRUCTIONS.md` - Backend setup
- `TURBOPACK_FIX.md` - Frontend error fixes

---

## 🔐 Security

- All passwords are hashed with bcrypt
- JWT tokens for authentication
- HIPAA-compliant audit logging
- Input validation and sanitization
- Role-based access control
- Secure API endpoints

---

## 🎨 Tech Stack

### Backend
- Node.js + Express
- Supabase (PostgreSQL)
- Redis (caching)
- Nodemailer (emails)
- bcrypt (password hashing)

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Shadcn/ui components
- Zustand (state management)

---

## 📊 Features in Detail

### Dynamic Dashboard
- Real-time stats with auto-refresh
- Recent appointments display
- Recent prescriptions display
- Activity feed
- Progress indicators
- Role-based content

### Patient Management
- Complete patient profiles
- Medical history tracking
- Vital signs monitoring
- Diagnosis records
- Prescription management

### Appointment System
- Easy scheduling
- Doctor assignment
- Status tracking
- Reminder notifications
- Calendar integration

---

## 🚀 Deployment

### Backend
1. Set environment variables
2. Run migrations: `npm run migrate`
3. Setup roles: `npm run setup-roles`
4. Start: `npm start`

### Frontend
1. Build: `npm run build`
2. Start: `npm start`

---

## 📝 License

MIT License - See LICENSE file for details

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

---

## 📞 Support

For issues or questions:
1. Check documentation in `/docs`
2. Review troubleshooting guides
3. Check console logs
4. Verify environment variables

---

## ✨ Credits

Built with ❤️ using modern web technologies

---

**Ready to start? Just run the two commands at the top!** 🚀

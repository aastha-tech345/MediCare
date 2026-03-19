const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

const setupRolesAndPermissions = async () => {
  console.log('🚀 Setting up roles and permissions...\n');

  try {
    // 1. Create default roles
    console.log('📋 Creating default roles...');
    const roles = [
      { name: 'Admin', description: 'Full system access' },
      { name: 'Doctor', description: 'Medical staff with patient access' },
      { name: 'Nurse', description: 'Nursing staff with limited access' },
      { name: 'Staff', description: 'Administrative staff' },
      { name: 'Patient', description: 'Patient with own data access' }
    ];

    const createdRoles = {};
    
    for (const role of roles) {
      const { data: existingRole } = await supabase
        .from('roles')
        .select('*')
        .eq('name', role.name)
        .single();

      if (existingRole) {
        console.log(`  ✓ Role "${role.name}" already exists`);
        createdRoles[role.name] = existingRole;
      } else {
        const { data: newRole, error } = await supabase
          .from('roles')
          .insert([role])
          .select()
          .single();

        if (error) {
          console.error(`  ✗ Error creating role "${role.name}":`, error.message);
        } else {
          console.log(`  ✓ Created role "${role.name}"`);
          createdRoles[role.name] = newRole;
        }
      }
    }

    // 2. Create default permissions
    console.log('\n🔐 Creating default permissions...');
    
    const sections = [
      'Dashboard',
      'Appointments',
      'Prescriptions',
      'Patients',
      'Vitals',
      'Diagnosis',
      'Roles',
      'Permissions',
      'Reports'
    ];

    const permissionsConfig = {
      'Admin': sections.map(section => ({
        section,
        can_view: true,
        can_edit: true,
        can_delete: true,
        is_own: false
      })),
      'Doctor': [
        { section: 'Dashboard', can_view: true, can_edit: false, can_delete: false, is_own: false },
        { section: 'Appointments', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Prescriptions', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Patients', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Vitals', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Diagnosis', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Reports', can_view: true, can_edit: false, can_delete: false, is_own: false }
      ],
      'Nurse': [
        { section: 'Dashboard', can_view: true, can_edit: false, can_delete: false, is_own: false },
        { section: 'Appointments', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Patients', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Vitals', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Prescriptions', can_view: true, can_edit: false, can_delete: false, is_own: false }
      ],
      'Staff': [
        { section: 'Dashboard', can_view: true, can_edit: false, can_delete: false, is_own: false },
        { section: 'Appointments', can_view: true, can_edit: true, can_delete: false, is_own: false },
        { section: 'Patients', can_view: true, can_edit: true, can_delete: false, is_own: false }
      ],
      'Patient': [
        { section: 'Dashboard', can_view: true, can_edit: false, can_delete: false, is_own: true },
        { section: 'Appointments', can_view: true, can_edit: true, can_delete: false, is_own: true },
        { section: 'Prescriptions', can_view: true, can_edit: false, can_delete: false, is_own: true },
        { section: 'Vitals', can_view: true, can_edit: false, can_delete: false, is_own: true },
        { section: 'Diagnosis', can_view: true, can_edit: false, can_delete: false, is_own: true }
      ]
    };

    for (const [roleName, permissions] of Object.entries(permissionsConfig)) {
      const role = createdRoles[roleName];
      if (!role) continue;

      console.log(`\n  Setting permissions for ${roleName}...`);

      for (const perm of permissions) {
        const { data: existing } = await supabase
          .from('permissions')
          .select('*')
          .eq('role_id', role.id)
          .eq('section', perm.section)
          .single();

        if (existing) {
          console.log(`    ✓ Permission for "${perm.section}" already exists`);
        } else {
          const { error } = await supabase
            .from('permissions')
            .insert([{
              role_id: role.id,
              ...perm
            }]);

          if (error) {
            console.error(`    ✗ Error creating permission for "${perm.section}":`, error.message);
          } else {
            console.log(`    ✓ Created permission for "${perm.section}"`);
          }
        }
      }
    }

    // 3. Assign default role to existing users without roles
    console.log('\n👥 Assigning default roles to users...');
    
    const { data: usersWithoutRoles } = await supabase
      .from('profiles')
      .select('id, role_id')
      .is('role_id', null);

    if (usersWithoutRoles && usersWithoutRoles.length > 0) {
      const staffRole = createdRoles['Staff'];
      
      for (const profile of usersWithoutRoles) {
        const { error } = await supabase
          .from('profiles')
          .update({ role_id: staffRole.id })
          .eq('id', profile.id);

        if (error) {
          console.error(`  ✗ Error assigning role to user ${profile.id}:`, error.message);
        } else {
          console.log(`  ✓ Assigned Staff role to user ${profile.id}`);
        }
      }
    } else {
      console.log('  ℹ No users without roles found');
    }

    console.log('\n✅ Setup completed successfully!\n');
    console.log('📝 Summary:');
    console.log(`  - Roles created: ${Object.keys(createdRoles).length}`);
    console.log(`  - Default role: Staff`);
    console.log(`  - Users updated: ${usersWithoutRoles?.length || 0}`);
    console.log('\n💡 Tip: You can now create users and they will automatically get the Staff role.');
    console.log('   To make a user an Admin, update their role_id in the profiles table.\n');

  } catch (error) {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  }
};

// Run setup
setupRolesAndPermissions()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

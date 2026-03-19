const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

const verifySetup = async () => {
  console.log('\n🔍 Verifying Healthcare System Setup...\n');

  try {
    // 1. Check roles
    console.log('1️⃣ Checking roles...');
    const { data: roles, error: rolesError } = await supabase
      .from('roles')
      .select('*');

    if (rolesError) {
      console.error('  ❌ Error fetching roles:', rolesError.message);
      return false;
    }

    console.log(`  ✅ Found ${roles.length} roles:`);
    roles.forEach(role => {
      console.log(`     - ${role.name} (ID: ${role.id})`);
    });

    // 2. Check permissions
    console.log('\n2️⃣ Checking permissions...');
    const { data: permissions, error: permError } = await supabase
      .from('permissions')
      .select('*, roles(name)');

    if (permError) {
      console.error('  ❌ Error fetching permissions:', permError.message);
      return false;
    }

    console.log(`  ✅ Found ${permissions.length} permissions`);
    
    // Group by role
    const permsByRole = {};
    permissions.forEach(perm => {
      const roleName = perm.roles?.name || 'Unknown';
      if (!permsByRole[roleName]) {
        permsByRole[roleName] = [];
      }
      permsByRole[roleName].push(perm.section);
    });

    Object.entries(permsByRole).forEach(([role, sections]) => {
      console.log(`     ${role}: ${sections.length} sections`);
    });

    // 3. Check profiles
    console.log('\n3️⃣ Checking user profiles...');
    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('id, role_id, roles(name)');

    if (profileError) {
      console.error('  ❌ Error fetching profiles:', profileError.message);
      return false;
    }

    console.log(`  ✅ Found ${profiles.length} user profiles:`);
    profiles.forEach(profile => {
      const roleName = profile.roles?.name || 'No Role';
      const roleStatus = profile.role_id ? '✅' : '❌';
      console.log(`     ${roleStatus} User ${profile.id.substring(0, 8)}... → ${roleName}`);
    });

    // Check for users without roles
    const usersWithoutRoles = profiles.filter(p => !p.role_id);
    if (usersWithoutRoles.length > 0) {
      console.log(`\n  ⚠️  Warning: ${usersWithoutRoles.length} users without roles!`);
      console.log('     Run: npm run setup-roles to fix this');
    }

    // 4. Summary
    console.log('\n📊 Summary:');
    console.log(`  ✅ Roles: ${roles.length}`);
    console.log(`  ✅ Permissions: ${permissions.length}`);
    console.log(`  ✅ User Profiles: ${profiles.length}`);
    console.log(`  ${usersWithoutRoles.length === 0 ? '✅' : '⚠️ '} Users with roles: ${profiles.length - usersWithoutRoles.length}/${profiles.length}`);

    if (usersWithoutRoles.length === 0 && roles.length >= 5 && permissions.length > 0) {
      console.log('\n✨ Setup is complete! Your system is ready to use.\n');
      console.log('🚀 Next steps:');
      console.log('   1. Restart your backend server (Ctrl+C then npm run dev)');
      console.log('   2. Try creating a patient');
      console.log('   3. If you need admin access, update your role in Supabase\n');
      return true;
    } else {
      console.log('\n⚠️  Setup incomplete. Please run: npm run setup-roles\n');
      return false;
    }

  } catch (error) {
    console.error('\n❌ Verification failed:', error.message);
    return false;
  }
};

verifySetup()
  .then((success) => process.exit(success ? 0 : 1))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function fixProfilesRLS() {
  console.log('🔧 Fixing Profiles RLS Policies...\n');

  // Create Supabase client with service role key
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // Read the SQL migration file
    const sqlPath = path.join(__dirname, '../database/migrations/011_fix_profiles_rls.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('📝 Applying RLS policy fixes...');
    
    // Execute the SQL
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });

    if (error) {
      console.error('❌ Error applying RLS fixes:', error.message);
      console.log('\n⚠️  Please run this SQL manually in Supabase SQL Editor:');
      console.log('   1. Go to https://supabase.com/dashboard/project/kzovgqhkityqvpqfvuiw/sql/new');
      console.log('   2. Copy the SQL from: healthcare/backend/database/migrations/011_fix_profiles_rls.sql');
      console.log('   3. Paste and run it in the SQL editor\n');
      return;
    }

    console.log('✅ RLS policies fixed successfully!\n');
    console.log('You can now restart your backend server and try creating patient data again.');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n⚠️  Please run the SQL manually in Supabase SQL Editor:');
    console.log('   1. Go to https://supabase.com/dashboard/project/kzovgqhkityqvpqfvuiw/sql/new');
    console.log('   2. Copy the SQL from: healthcare/backend/database/migrations/011_fix_profiles_rls.sql');
    console.log('   3. Paste and run it in the SQL editor\n');
  }
}

fixProfilesRLS();

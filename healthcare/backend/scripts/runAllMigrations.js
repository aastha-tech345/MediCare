const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * Run all database migrations in order
 * This script will execute all SQL migration files
 */

async function runAllMigrations() {
  console.log('🚀 Starting database migrations...\n');

  // Create Supabase client with service role key
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // List of migration files in order
  const migrations = [
    '001_create_profiles_table.sql',
    '002_create_appointments_table.sql',
    '003_create_prescriptions_table.sql',
    '004_create_lab_reports_table.sql',
    '005_create_roles_table.sql',
    '006_create_permissions_table.sql',
    '007_create_patients_table.sql',
    '008_create_patient_vitals_table.sql',
    '009_create_patient_diagnosis_table.sql',
    '010_add_patient_password_columns.sql',
    '011_create_blood_bank_tables.sql'
  ];

  const migrationsDir = path.join(__dirname, '../database/migrations');
  let successCount = 0;
  let failCount = 0;

  for (const migrationFile of migrations) {
    const migrationPath = path.join(migrationsDir, migrationFile);
    
    console.log(`📄 Running migration: ${migrationFile}`);
    
    try {
      // Check if file exists
      if (!fs.existsSync(migrationPath)) {
        console.log(`   ⚠️  File not found, skipping...\n`);
        continue;
      }

      // Read SQL file
      const sql = fs.readFileSync(migrationPath, 'utf8');
      
      // Split by semicolon and execute each statement
      const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));

      for (const statement of statements) {
        if (statement.trim()) {
          const { error } = await supabase.rpc('exec_sql', { 
            sql_query: statement + ';' 
          });

          if (error) {
            // Some errors are okay (like "already exists")
            if (error.message.includes('already exists') || 
                error.message.includes('duplicate')) {
              console.log(`   ℹ️  Skipping: ${error.message.split('\n')[0]}`);
            } else {
              throw error;
            }
          }
        }
      }

      console.log(`   ✅ Completed successfully\n`);
      successCount++;

    } catch (error) {
      console.error(`   ❌ Error: ${error.message}\n`);
      failCount++;
      
      // Ask if user wants to continue
      if (failCount > 3) {
        console.log('⚠️  Too many errors. Please check your database connection and try again.\n');
        break;
      }
    }
  }

  // Summary
  console.log('═══════════════════════════════════════');
  console.log('📊 Migration Summary');
  console.log('═══════════════════════════════════════');
  console.log(`✅ Successful: ${successCount}`);
  console.log(`❌ Failed: ${failCount}`);
  console.log(`📝 Total: ${migrations.length}`);
  console.log('═══════════════════════════════════════\n');

  if (failCount === 0) {
    console.log('🎉 All migrations completed successfully!\n');
    console.log('📋 Next steps:');
    console.log('   1. Run: npm run setup-roles (if not done)');
    console.log('   2. Verify tables in Supabase dashboard');
    console.log('   3. Start your application\n');
  } else {
    console.log('⚠️  Some migrations failed. Please check the errors above.\n');
    console.log('💡 Common issues:');
    console.log('   - Database connection problems');
    console.log('   - Missing permissions');
    console.log('   - Tables already exist (this is usually okay)\n');
    console.log('📋 Manual migration:');
    console.log('   If automatic migration fails, you can run SQL files manually:');
    console.log('   1. Go to Supabase Dashboard → SQL Editor');
    console.log('   2. Copy content from migration files');
    console.log('   3. Run each migration manually\n');
  }
}

// Run migrations
runAllMigrations().catch(error => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});

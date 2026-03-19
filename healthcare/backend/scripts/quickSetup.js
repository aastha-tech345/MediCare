#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

console.log('\n🚀 MediCare Quick Setup\n');
console.log('This will set up your database with roles and permissions.\n');

const runCommand = (command, description) => {
  console.log(`\n📦 ${description}...`);
  try {
    execSync(command, { stdio: 'inherit', cwd: __dirname });
    console.log(`✅ ${description} completed!\n`);
    return true;
  } catch (error) {
    console.error(`❌ ${description} failed!`);
    console.error(error.message);
    return false;
  }
};

const setup = async () => {
  console.log('Step 1: Running database migrations...');
  const migrationsSuccess = runCommand(
    'node createTables.js',
    'Database migrations'
  );

  if (!migrationsSuccess) {
    console.log('\n⚠️  Migrations failed. Continuing with roles setup...\n');
  }

  console.log('Step 2: Setting up roles and permissions...');
  const rolesSuccess = runCommand(
    'node setupRolesAndPermissions.js',
    'Roles and permissions setup'
  );

  if (rolesSuccess) {
    console.log('\n✨ Setup completed successfully!\n');
    console.log('📝 Next steps:');
    console.log('   1. Start the backend: npm run dev');
    console.log('   2. Start the frontend: cd ../frontend && npm run dev');
    console.log('   3. Create your first patient!\n');
    console.log('💡 To make a user an admin, update their role_id in the profiles table.\n');
  } else {
    console.log('\n❌ Setup failed. Please check the errors above.\n');
    process.exit(1);
  }
};

setup();

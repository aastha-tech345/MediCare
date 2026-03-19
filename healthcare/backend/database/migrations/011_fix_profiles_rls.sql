-- Fix RLS policies for profiles table
-- This allows the service role to insert/update profiles

-- Drop existing policies if any
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON profiles;
DROP POLICY IF EXISTS "Enable insert for service role" ON profiles;
DROP POLICY IF EXISTS "Enable update for service role" ON profiles;
DROP POLICY IF EXISTS "Enable delete for service role" ON profiles;

-- Option 1: Disable RLS temporarily (RECOMMENDED FOR DEVELOPMENT)
-- Uncomment the line below to disable RLS
-- ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Option 2: Create proper RLS policies (RECOMMENDED FOR PRODUCTION)
-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Allow service role to do everything (bypasses RLS)
CREATE POLICY "Service role has full access"
ON profiles
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Allow authenticated users to read their own profile
CREATE POLICY "Users can read own profile"
ON profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Allow authenticated users to update their own profile
CREATE POLICY "Users can update own profile"
ON profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Allow service role to insert profiles (for auto-creation)
CREATE POLICY "Service role can insert profiles"
ON profiles
FOR INSERT
TO service_role
WITH CHECK (true);

-- Allow authenticated users to insert their own profile
CREATE POLICY "Users can insert own profile"
ON profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

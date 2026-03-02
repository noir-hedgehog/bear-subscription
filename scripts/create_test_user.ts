import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Error: Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const TEST_USER = {
  email: 'test@example.com',
  password: 'password123',
  user_metadata: {
    name: 'Test User'
  },
  email_confirm: true
};

async function createTestUser() {
  console.log(`Creating test user: ${TEST_USER.email}...`);

  try {
    // Check if user already exists
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) throw listError;
    
    const existingUser = users.find(u => u.email === TEST_USER.email);
    
    if (existingUser) {
      console.log('Test user already exists.');
      console.log('User ID:', existingUser.id);
      return;
    }

    // Create user
    const { data, error } = await supabase.auth.admin.createUser({
      email: TEST_USER.email,
      password: TEST_USER.password,
      user_metadata: TEST_USER.user_metadata,
      email_confirm: true
    });

    if (error) throw error;

    console.log('Test user created successfully!');
    console.log('Email:', data.user.email);
    console.log('Password:', TEST_USER.password);
    console.log('User ID:', data.user.id);
    
  } catch (error) {
    console.error('Error creating test user:', error);
  }
}

createTestUser();

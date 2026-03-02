import { createClient } from '@supabase/supabase-js';

// Food Token Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabaseFood = createClient(supabaseUrl, supabaseKey);

// Database schema for Food Token system
export const createFoodTokenTables = async () => {
  try {
    // Create tokens table
    await supabaseFood.rpc('create_tokens_table', {});
    
    // Create students table
    await supabaseFood.rpc('create_students_table', {});
    
    // Create departments table
    await supabaseFood.rpc('create_departments_table', {});
    
    console.log('Food Token tables created successfully');
  } catch (error) {
    console.error('Error creating Food Token tables:', error);
  }
};

// SQL for creating tables (to be run in Supabase SQL editor)
export const foodTokenSchema = `
-- Create tokens table
CREATE TABLE IF NOT EXISTS food_tokens (
    id TEXT PRIMARY KEY,
    meal_type TEXT NOT NULL,
    department TEXT NOT NULL,
    payment_type TEXT NOT NULL,
    price INTEGER DEFAULT 0,
    reason TEXT,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    issued_by TEXT NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP WITH TIME ZONE,
    used_by TEXT,
    claimed_by TEXT,
    claimed_at TIMESTAMP WITH TIME ZONE,
    student_name TEXT,
    student_roll_no TEXT,
    status TEXT DEFAULT 'available',
    expires_at TIMESTAMP WITH TIME ZONE,
    company_id TEXT NOT NULL
);

-- Create students table
CREATE TABLE IF NOT EXISTS food_students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    roll_no TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    department TEXT NOT NULL,
    claimed_tokens TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    password TEXT NOT NULL,
    company_id TEXT NOT NULL
);

-- Create departments table
CREATE TABLE IF NOT EXISTS food_departments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    company_id TEXT NOT NULL,
    UNIQUE(name, company_id)
);

-- Insert default departments
INSERT INTO food_departments (id, name, company_id) VALUES
('dept-1', 'RPS', 'default'),
('dept-2', 'KPM', 'default'),
('dept-3', 'RTC', 'default'),
('dept-4', 'RCAS', 'default'),
('dept-5', 'Admin', 'default'),
('dept-6', 'Chairman Office', 'default'),
('dept-7', 'HR', 'default')
ON CONFLICT (name, company_id) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE food_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_departments ENABLE ROW LEVEL SECURITY;

-- Create policies (basic - adjust based on your needs)
CREATE POLICY "Enable read access for all users" ON food_tokens FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON food_tokens FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON food_tokens FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all users" ON food_students FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON food_students FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON food_students FOR UPDATE USING (true);

CREATE POLICY "Enable read access for all users" ON food_departments FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON food_departments FOR INSERT WITH CHECK (true);
`;

-- Food Token System Database Schema
-- This table stores all food tokens issued by the system

CREATE TABLE IF NOT EXISTS tokens (
    id SERIAL PRIMARY KEY,
    token_number VARCHAR(50) UNIQUE NOT NULL,
    meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('Breakfast', 'Lunch', 'Dinner')),
    department VARCHAR(100) NOT NULL,
    payment_type VARCHAR(10) NOT NULL CHECK (payment_type IN ('Paid', 'Free')),
    price DECIMAL(10,2) DEFAULT 0,
    reason TEXT,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    issued_by VARCHAR(100) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE,
    used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP WITH TIME ZONE,
    used_by VARCHAR(100),
    claimed_by VARCHAR(255),
    claimed_at TIMESTAMP WITH TIME ZONE,
    student_name VARCHAR(255),
    student_roll_no VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tokens_token_number ON tokens(token_number);
CREATE INDEX IF NOT EXISTS idx_tokens_issued_at ON tokens(issued_at);
CREATE INDEX IF NOT EXISTS idx_tokens_meal_type ON tokens(meal_type);
CREATE INDEX IF NOT EXISTS idx_tokens_department ON tokens(department);
CREATE INDEX IF NOT EXISTS idx_tokens_used ON tokens(used);
CREATE INDEX IF NOT EXISTS idx_tokens_claimed_by ON tokens(claimed_by);
CREATE INDEX IF NOT EXISTS idx_tokens_expires_at ON tokens(expires_at);

-- Create a trigger to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tokens_updated_at 
    BEFORE UPDATE ON tokens 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing
INSERT INTO tokens (token_number, meal_type, department, payment_type, price, issued_by, expires_at) VALUES
('FT2024-001', 'Lunch', 'RPS', 'Paid', 30.00, 'admin', NOW() + INTERVAL '1 day'),
('FT2024-002', 'Breakfast', 'KPM', 'Paid', 20.00, 'admin', NOW() + INTERVAL '1 day'),
('FT2024-003', 'Dinner', 'RTC', 'Free', 0.00, 'admin', NOW() + INTERVAL '1 day');
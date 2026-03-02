-- Organizations table
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    gst_number VARCHAR(15) UNIQUE,
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Companies table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    gst_number VARCHAR(15) UNIQUE,
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles table
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    permissions JSONB NOT NULL DEFAULT '{}',
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    is_super_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    photo_url TEXT,
    mobile_number VARCHAR(15),
    department VARCHAR(100),
    accessible_company_ids UUID[] DEFAULT '{}',
    company_roles JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Visitors table
CREATE TABLE visitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    contact VARCHAR(255),
    mobile_number VARCHAR(15),
    company VARCHAR(255),
    purpose VARCHAR(50),
    whom_to_meet VARCHAR(255),
    department VARCHAR(100),
    check_in_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    check_out_time TIMESTAMP,
    photo_url TEXT,
    is_starred BOOLEAN DEFAULT FALSE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE
);

-- Passes table
CREATE TABLE passes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pass_number VARCHAR(50) UNIQUE NOT NULL,
    valid_until TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    visitor_id UUID REFERENCES visitors(id) ON DELETE CASCADE
);

-- Employees table
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    mobile_number VARCHAR(15),
    photo_url TEXT,
    licence_number VARCHAR(50),
    vehicle_license_plate VARCHAR(20),
    vehicle_type VARCHAR(50),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicles table
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    license_plate VARCHAR(20) NOT NULL,
    type VARCHAR(50),
    visitor_id UUID REFERENCES visitors(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    vehicle_photo_url TEXT
);

-- Halls table
CREATE TABLE halls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    capacity INTEGER,
    amenities TEXT[],
    photo_url TEXT,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE
);

-- Bookings table
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hall_id UUID REFERENCES halls(id) ON DELETE CASCADE,
    purpose TEXT,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    booked_by VARCHAR(255),
    booked_by_email VARCHAR(255),
    department VARCHAR(100),
    contact_mobile VARCHAR(15),
    status VARCHAR(20) DEFAULT 'pending',
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    selected_amenities TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Helpdesk tickets table
CREATE TABLE helpdesk_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(30) DEFAULT 'open',
    priority VARCHAR(10) DEFAULT 'medium',
    category VARCHAR(50),
    submitter_id UUID REFERENCES users(id),
    submitter_name VARCHAR(255),
    submitter_email VARCHAR(255),
    submitter_mobile VARCHAR(15),
    submitter_company VARCHAR(255),
    assignee_id UUID REFERENCES users(id),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    root_cause_analysis TEXT,
    quotation JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ticket comments table
CREATE TABLE ticket_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID REFERENCES helpdesk_tickets(id) ON DELETE CASCADE,
    author_id UUID REFERENCES users(id),
    author_name VARCHAR(255),
    comment_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Workflows table
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    trigger_type VARCHAR(50),
    steps JSONB DEFAULT '[]',
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    is_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pass requests table
CREATE TABLE pass_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_name VARCHAR(255) NOT NULL,
    visitor_contact VARCHAR(255),
    visitor_mobile_number VARCHAR(15),
    visitor_company VARCHAR(255),
    purpose VARCHAR(50),
    visit_date TIMESTAMP,
    requester_name VARCHAR(255),
    requester_contact VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending',
    visitor_photo_url TEXT,
    vehicle_license_plate VARCHAR(20),
    vehicle_type VARCHAR(50),
    vehicle_photo_url TEXT,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_visitors_company_id ON visitors(company_id);
CREATE INDEX idx_employees_company_id ON employees(company_id);
CREATE INDEX idx_passes_visitor_id ON passes(visitor_id);
CREATE INDEX idx_bookings_hall_id ON bookings(hall_id);
CREATE INDEX idx_bookings_company_id ON bookings(company_id);
CREATE INDEX idx_helpdesk_tickets_company_id ON helpdesk_tickets(company_id);
CREATE INDEX idx_ticket_comments_ticket_id ON ticket_comments(ticket_id);
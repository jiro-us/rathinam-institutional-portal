CREATE TABLE IF NOT EXISTS visitor_passes (
    id SERIAL PRIMARY KEY,
    pass_id VARCHAR(10) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    vehicle_number VARCHAR(20),
    meet_person VARCHAR(255) NOT NULL,
    purpose VARCHAR(255) NOT NULL,
    profile_photo TEXT,
    token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    qr_png_url TEXT,
    check_in TIMESTAMP,
    check_out TIMESTAMP,
    valid_from TIMESTAMP NOT NULL DEFAULT NOW(),
    valid_to TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_passes_token ON visitor_passes(token);
CREATE INDEX IF NOT EXISTS idx_visitor_passes_pass_id ON visitor_passes(pass_id);
CREATE INDEX IF NOT EXISTS idx_visitor_passes_status ON visitor_passes(status);
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: "postgresql://rathinam_user:Rathinam@123@localhost:5432/rathinam_portal",
});

async function createVehicleTables() {
  console.log('🚗 Creating Vehicle QR Tables...');
  
  try {
    // Create vehicle_qr_codes table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vehicle_qr_codes (
        id SERIAL PRIMARY KEY,
        employee_id VARCHAR(50) NOT NULL,
        vehicle_number VARCHAR(20) NOT NULL,
        qr_data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT true,
        UNIQUE(employee_id, vehicle_number)
      );
    `);
    
    // Insert sample data
    await pool.query(`
      INSERT INTO vehicle_qr_codes (employee_id, vehicle_number, qr_data) VALUES
      ('EMP001', 'TN01AB1234', '{"type":"vehicle","employeeId":"EMP001","vehicleNumber":"TN01AB1234"}'),
      ('EMP002', 'TN02CD5678', '{"type":"vehicle","employeeId":"EMP002","vehicleNumber":"TN02CD5678"}')
      ON CONFLICT (employee_id, vehicle_number) DO NOTHING;
    `);
    
    console.log('✅ Vehicle QR tables created successfully');
    
    // Verify data
    const result = await pool.query('SELECT COUNT(*) FROM vehicle_qr_codes');
    console.log(`✅ Vehicle QR records: ${result.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ Error creating vehicle tables:', error);
  } finally {
    await pool.end();
  }
}

createVehicleTables();
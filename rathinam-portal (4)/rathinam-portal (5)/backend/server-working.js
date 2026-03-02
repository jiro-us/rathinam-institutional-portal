import express from 'express';
import cors from 'cors';
import pkg from 'pg';
import QRCode from 'qrcode';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pkg;
const app = express();
const PORT = 3001;

// Database connection
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'Gokul@396117',
  database: 'rathinam_portal'
});

// Test database connection and ensure tables exist
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Database connected successfully');
    
    // Create visitor_passes table with TEXT qr_code column
    await client.query(`
      CREATE TABLE IF NOT EXISTS visitor_passes (
        id SERIAL PRIMARY KEY,
        pass_id VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        company VARCHAR(100),
        purpose VARCHAR(200),
        mobile VARCHAR(20),
        contact VARCHAR(100),
        check_in TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        valid_until TIMESTAMP NOT NULL,
        status VARCHAR(20) DEFAULT 'Active',
        qr_code TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Database table visitor_passes ready');
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

// Middleware with 50MB limits
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ 
  limit: '50mb',
  parameterLimit: 50000,
  extended: true
}));
app.use(express.urlencoded({ 
  limit: '50mb', 
  extended: true,
  parameterLimit: 50000
}));
app.use(express.raw({ limit: '50mb' }));
app.use(express.text({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const dbResult = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'OK', 
      message: 'Backend and database are running',
      database: 'Connected',
      timestamp: dbResult.rows[0].now
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR', 
      message: 'Database connection failed',
      error: error.message 
    });
  }
});

// Create visitor pass with QR code
app.post('/api/passes', async (req, res) => {
  try {
    const { name, company, purpose, mobile, contact } = req.body;
    console.log('🔄 Creating pass for:', name);
    
    // Generate unique pass ID
    const passId = `PASS-${Date.now().toString().slice(-6)}`;
    const checkIn = new Date();
    const validUntil = new Date(checkIn.getTime() + 24 * 60 * 60 * 1000);
    
    console.log('🔄 Generated pass ID:', passId);
    console.log('🔄 Valid until:', validUntil.toISOString());
    
    // Generate QR code
    const scanUrl = `https://mydomain.com/scan/${passId}`;
    console.log('🔄 Generating QR for URL:', scanUrl);
    
    const qrImage = await QRCode.toDataURL(scanUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' }
    });
    
    console.log('Generated QR:', qrImage.substring(0, 40));
    console.log('✅ QR Code generated, length:', qrImage.length);
    console.log('✅ Is valid data URL:', qrImage.startsWith('data:image/png;base64,'));
    
    // Insert into database
    const result = await pool.query(`
      INSERT INTO visitor_passes (pass_id, name, company, purpose, mobile, contact, check_in, valid_until, status, qr_code)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `, [passId, name, company, purpose, mobile, contact, checkIn, validUntil, 'Active', qrImage]);
    
    const savedPass = result.rows[0];
    console.log('✅ Pass saved to database');
    console.log('✅ Saved QR length:', savedPass.qr_code?.length || 'MISSING');
    
    res.json(savedPass);
  } catch (error) {
    console.error('❌ Error creating pass:', error);
    res.status(500).json({ error: 'Failed to create pass', details: error.message });
  }
});

// Get pass details with automatic expiry update
app.get('/api/pass/:passId', async (req, res) => {
  try {
    const { passId } = req.params;
    console.log('🔄 Fetching pass:', passId);
    
    const result = await pool.query('SELECT * FROM visitor_passes WHERE pass_id = $1', [passId]);
    
    if (result.rows.length === 0) {
      console.log('❌ Pass not found:', passId);
      return res.status(404).json({ error: 'Pass not found' });
    }
    
    const pass = result.rows[0];
    console.log('✅ Pass found, QR length:', pass.qr_code?.length || 'MISSING');
    
    const now = new Date();
    const isExpired = now > new Date(pass.valid_until);
    
    // Auto-expire pass
    if (isExpired && pass.status !== 'Expired') {
      await pool.query('UPDATE visitor_passes SET status = $1 WHERE pass_id = $2', ['Expired', passId]);
      pass.status = 'Expired';
      console.log('✅ Pass auto-expired');
    }
    
    const response = { ...pass, isExpired };
    console.log('✅ Returning pass with QR:', !!response.qr_code);
    
    res.json(response);
  } catch (error) {
    console.error('❌ Error fetching pass:', error);
    res.status(500).json({ error: 'Failed to fetch pass', details: error.message });
  }
});

// Check-in API
app.post('/api/pass/checkin/:passId', async (req, res) => {
  try {
    const { passId } = req.params;
    console.log('🔄 Checking in pass:', passId);
    
    const result = await pool.query('SELECT * FROM visitor_passes WHERE pass_id = $1', [passId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pass not found' });
    }
    
    const pass = result.rows[0];
    const now = new Date();
    const isExpired = now > new Date(pass.valid_until);
    
    if (isExpired) {
      await pool.query('UPDATE visitor_passes SET status = $1 WHERE pass_id = $2', ['Expired', passId]);
      return res.status(400).json({ error: 'Pass has expired' });
    }
    
    // Update status to Checked-in
    await pool.query('UPDATE visitor_passes SET status = $1 WHERE pass_id = $2', ['Checked-in', passId]);
    console.log('✅ Pass checked in successfully');
    
    res.json({ message: 'Successfully checked in', passId, status: 'Checked-in' });
  } catch (error) {
    console.error('❌ Error checking in:', error);
    res.status(500).json({ error: 'Failed to check in', details: error.message });
  }
});

// Get all visitor passes
app.get('/api/passes', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT pass_id, name, company, purpose, mobile, contact, check_in, valid_until, status, qr_code
      FROM visitor_passes 
      ORDER BY check_in DESC
    `);
    
    // Auto-update expired passes
    const now = new Date();
    const passes = result.rows.map(pass => {
      const isExpired = now > new Date(pass.valid_until);
      if (isExpired && pass.status !== 'Expired') {
        pool.query('UPDATE visitor_passes SET status = $1 WHERE pass_id = $2', ['Expired', pass.pass_id]);
        pass.status = 'Expired';
      }
      return pass;
    });
    
    res.json(passes);
  } catch (error) {
    console.error('❌ Error fetching passes:', error);
    res.status(500).json({ error: 'Failed to fetch passes', details: error.message });
  }
});

// Test QR generation
app.get('/api/test-qr', async (req, res) => {
  try {
    const testPassId = `TEST-${Date.now().toString().slice(-6)}`;
    const scanUrl = `https://mydomain.com/scan/${testPassId}`;
    const qrCode = await QRCode.toDataURL(scanUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' }
    });
    
    console.log('Generated QR:', qrCode.substring(0, 40));
    
    res.json({
      passId: testPassId,
      scanUrl,
      qrCode,
      qrCodeLength: qrCode.length,
      isValidDataUrl: qrCode.startsWith('data:image/png;base64,')
    });
  } catch (error) {
    console.error('❌ QR test failed:', error);
    res.status(500).json({ error: 'QR generation failed', details: error.message });
  }
});

// Scan page route
app.get('/scan/:passId', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/scan-page.html'));
});

// Start server
const startServer = async () => {
  const dbConnected = await testConnection();
  if (!dbConnected) {
    console.error('❌ Cannot start server without database connection');
    process.exit(1);
  }
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🚀 Backend server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🧪 Test QR: http://localhost:${PORT}/api/test-qr`);
    console.log(`\n✅ Backend ready with QR support!`);
  });
};

startServer().catch(error => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
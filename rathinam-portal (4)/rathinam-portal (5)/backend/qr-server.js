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

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'Gokul@396117',
  database: 'rathinam_portal'
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Create visitor pass with QR code
app.post('/api/passes', async (req, res) => {
  try {
    const { name, company, purpose, mobile, contact } = req.body;
    
    // Generate unique pass ID
    const passId = `PASS-${Date.now().toString().slice(-6)}`;
    const checkIn = new Date();
    const validUntil = new Date(checkIn.getTime() + 24 * 60 * 60 * 1000);
    
    // Generate base64 QR code
    const scanUrl = `https://mydomain.com/scan/${passId}`;
    const qrCode = await QRCode.toDataURL(scanUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' }
    });
    
    // Insert into database with status = "Active"
    const result = await pool.query(`
      INSERT INTO visitor_passes (pass_id, name, company, purpose, mobile, contact, check_in, valid_until, status, qr_code)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `, [passId, name, company, purpose, mobile, contact, checkIn, validUntil, 'Active', qrCode]);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating pass:', error);
    res.status(500).json({ error: 'Failed to create pass' });
  }
});

// Get pass details with automatic expiry update
app.get('/api/pass/:passId', async (req, res) => {
  try {
    const { passId } = req.params;
    const result = await pool.query('SELECT * FROM visitor_passes WHERE pass_id = $1', [passId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pass not found' });
    }
    
    const pass = result.rows[0];
    const now = new Date();
    const isExpired = now > new Date(pass.valid_until);
    
    // Auto-update status if expired
    if (isExpired && pass.status !== 'Expired') {
      await pool.query('UPDATE visitor_passes SET status = $1 WHERE pass_id = $2', ['Expired', passId]);
      pass.status = 'Expired';
    }
    
    res.json({
      ...pass,
      isExpired
    });
  } catch (error) {
    console.error('Error fetching pass:', error);
    res.status(500).json({ error: 'Failed to fetch pass' });
  }
});

// Check-in API
app.post('/api/pass/checkin/:passId', async (req, res) => {
  try {
    const { passId } = req.params;
    
    // Check if pass exists and is not expired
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
    
    res.json({ message: 'Successfully checked in', passId, status: 'Checked-in' });
  } catch (error) {
    console.error('Error checking in:', error);
    res.status(500).json({ error: 'Failed to check in' });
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
        // Update in database asynchronously
        pool.query('UPDATE visitor_passes SET status = $1 WHERE pass_id = $2', ['Expired', pass.pass_id]);
        pass.status = 'Expired';
      }
      return pass;
    });
    
    res.json(passes);
  } catch (error) {
    console.error('Error fetching passes:', error);
    res.status(500).json({ error: 'Failed to fetch passes' });
  }
});

// Test QR generation endpoint
app.get('/api/test-qr', async (req, res) => {
  try {
    const testPassId = `TEST-${Date.now().toString().slice(-6)}`;
    const scanUrl = `https://mydomain.com/scan/${testPassId}`;
    const qrCode = await QRCode.toDataURL(scanUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' }
    });
    
    res.json({
      passId: testPassId,
      scanUrl,
      qrCode,
      qrCodeLength: qrCode.length,
      isValidDataUrl: qrCode.startsWith('data:image/png;base64,')
    });
  } catch (error) {
    console.error('QR test failed:', error);
    res.status(500).json({ error: 'QR generation failed', details: error.message });
  }
});

// Scan page route
app.get('/scan/:passId', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/scan-page.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 QR Server running on http://localhost:${PORT}`);
});
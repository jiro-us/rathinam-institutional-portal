import express from 'express';
import cors from 'cors';
import pkg from 'pg';
import QRCode from 'qrcode';
import { createCanvas } from 'canvas';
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

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Scan page route
app.get('/scan/:passId', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/scan.html'));
});

// API to get pass details for scanning
app.get('/api/scan/:passId', async (req, res) => {
  try {
    const { passId } = req.params;
    const visitorId = passId.replace('PASS-', '');
    
    const result = await pool.query('SELECT * FROM visitors WHERE id = $1', [visitorId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pass not found' });
    }
    
    const visitor = result.rows[0];
    const checkInTime = new Date(visitor.check_in_time);
    const validUntil = new Date(checkInTime.getTime() + 24 * 60 * 60 * 1000);
    const isExpired = new Date() > validUntil;
    
    res.json({
      passId: `PASS-${visitor.id.toString().padStart(2, '0')}`,
      visitor,
      checkInTime,
      validUntil,
      status: isExpired ? 'expired' : 'active',
      isExpired
    });
  } catch (error) {
    console.error('Scan error:', error);
    res.status(500).json({ error: 'Scan failed' });
  }
});

// Create visitor
app.post('/api/visitors', async (req, res) => {
  try {
    const { name, contact, mobileNumber, company, purpose, whomToMeet, department, photoUrl } = req.body;
    
    const result = await pool.query(`
      INSERT INTO visitors (name, contact, mobile_number, company, purpose, whom_to_meet, department, photo_url) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
      RETURNING *
    `, [name, contact, mobileNumber, company, purpose, whomToMeet, department, photoUrl]);
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Get visitor pass with QR
app.get('/api/visitors/:id/pass', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM visitors WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Visitor not found' });
    }
    
    const visitor = result.rows[0];
    const passId = `PASS-${visitor.id.toString().padStart(2, '0')}`;
    const scanUrl = `${req.protocol}://${req.get('host')}/scan/${passId}`;
    
    const qrCodeDataURL = await QRCode.toDataURL(scanUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' }
    });
    
    res.json({
      visitor,
      qrCode: qrCodeDataURL,
      passId: passId,
      scanUrl: scanUrl,
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
  } catch (error) {
    res.status(500).json({ error: 'Pass generation failed' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
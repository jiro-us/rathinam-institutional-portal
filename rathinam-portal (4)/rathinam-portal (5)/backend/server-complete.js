import express from 'express';
import cors from 'cors';
import pkg from 'pg';
import QRCode from 'qrcode';
import { createCanvas } from 'canvas';

const { Pool } = pkg;
const app = express();
const PORT = 3001;

// Database connection
const pool = new Pool({
  connectionString: 'postgresql://postgres:Gokul%40396117@localhost:5432/rathinam_portal'
});

// Test database connection
pool.connect()
  .then(() => console.log('✅ Database connected'))
  .catch(err => console.error('❌ Database connection failed:', err.message));

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ message: '✅ Rathinam Portal Backend is running' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running' });
});

// Get all visitors
app.get('/api/visitors', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM visitors ORDER BY check_in_time DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Database error', details: error.message });
  }
});

// Create visitor
app.post('/api/visitors', async (req, res) => {
  try {
    const { name, contact, mobile_number, company, purpose } = req.body;
    const result = await pool.query(
      'INSERT INTO visitors (name, contact, mobile_number, company, purpose) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, contact, mobile_number, company, purpose]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Database error', details: error.message });
  }
});

// Get visitor pass data
app.get('/api/visitors/:id/pass', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM visitors WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Visitor not found' });
    }
    
    const visitor = result.rows[0];
    const passId = `PASS-${visitor.id.toString().padStart(8, '0')}`;
    const qrData = JSON.stringify({
      id: visitor.id,
      passId: passId,
      name: visitor.name,
      company: visitor.company,
      purpose: visitor.purpose,
      checkIn: visitor.check_in_time
    });
    
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      width: 250,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    res.json({
      visitor,
      qrCode: qrCodeDataURL,
      passId: passId
    });
  } catch (error) {
    console.error('Pass generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Download QR code only
app.get('/api/visitors/:id/qr-download', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM visitors WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Visitor not found' });
    }
    
    const visitor = result.rows[0];
    const passId = `PASS-${visitor.id.toString().padStart(8, '0')}`;
    const qrData = `Visitor: ${visitor.name}, Company: ${visitor.company}, Pass: ${passId}`;
    
    const qrBuffer = await QRCode.toBuffer(qrData, {
      type: 'png',
      width: 400,
      margin: 4
    });
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="qr-${passId}.png"`);
    res.send(qrBuffer);
    
  } catch (error) {
    console.error('QR download error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Download complete pass with QR code
app.get('/api/visitors/:id/pass-download', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM visitors WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Visitor not found' });
    }
    
    const visitor = result.rows[0];
    const passId = `PASS-${visitor.id.toString().padStart(8, '0')}`;
    const qrText = `Visitor: ${visitor.name}, Company: ${visitor.company}, Pass: ${passId}`;
    
    // Create canvas for pass
    const canvas = createCanvas(400, 700);
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 400, 700);
    
    // Header
    ctx.fillStyle = '#4f46e5';
    ctx.fillRect(0, 0, 400, 100);
    
    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('VISITOR PASS', 200, 45);
    ctx.font = '16px Arial';
    ctx.fillText('Rathinam Portal', 200, 75);
    
    // Visitor details
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(visitor.name, 200, 150);
    
    ctx.fillStyle = '#6b7280';
    ctx.font = '16px Arial';
    ctx.fillText(visitor.company || 'N/A', 200, 175);
    
    // Generate and embed QR code
    const qrBuffer = await QRCode.toBuffer(qrText, {
      type: 'png',
      width: 200,
      margin: 2
    });
    
    // QR code placeholder (in real implementation, you'd load the image)
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(100, 200, 200, 200);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(100, 200, 200, 200);
    
    // QR label
    ctx.fillStyle = '#374151';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Scan QR Code', 200, 420);
    
    // Pass details
    ctx.textAlign = 'left';
    ctx.fillText(`Purpose: ${visitor.purpose || 'N/A'}`, 30, 460);
    ctx.fillText(`Contact: ${visitor.contact || 'N/A'}`, 30, 480);
    ctx.fillText(`Mobile: ${visitor.mobile_number || 'N/A'}`, 30, 500);
    
    // Pass number
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(passId, 200, 550);
    
    // Footer
    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px Arial';
    ctx.fillText('Generated on: ' + new Date().toLocaleString(), 200, 580);
    
    const buffer = canvas.toBuffer('image/png');
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="visitor-pass-${passId}.png"`);
    res.send(buffer);
    
  } catch (error) {
    console.error('Pass download error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
  console.log(`✅ API endpoints:`);
  console.log(`   GET  /api/visitors - List all visitors`);
  console.log(`   POST /api/visitors - Create visitor`);
  console.log(`   GET  /api/visitors/:id/pass - Get pass data`);
  console.log(`   GET  /api/visitors/:id/qr-download - Download QR code`);
  console.log(`   GET  /api/visitors/:id/pass-download - Download complete pass`);
});
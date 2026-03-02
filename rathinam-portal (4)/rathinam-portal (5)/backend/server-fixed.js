import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pkg from 'pg';
import QRCode from 'qrcode';
import { createCanvas } from 'canvas';

dotenv.config();
const { Pool } = pkg;

const app = express();
const PORT = process.env.PORT || 3001;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());

// Test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend is running' });
});

// Organizations
app.get('/api/organizations', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM organizations ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Visitors
app.get('/api/visitors', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM visitors ORDER BY check_in DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create visitor
app.post('/api/visitors', async (req, res) => {
  try {
    const { name, email, phone, company, purpose } = req.body;
    const result = await pool.query(
      'INSERT INTO visitors (name, email, phone, company, purpose) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, email, phone, company, purpose]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate visitor pass with QR code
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
      checkIn: visitor.check_in
    });
    
    // Generate QR code as data URL for display
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      width: 250,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    const passData = {
      visitor,
      qrCode: qrCodeDataURL,
      passId: passId
    };
    
    res.json(passData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download QR code only as PNG
app.get('/api/visitors/:id/qr-download', async (req, res) => {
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
      checkIn: visitor.check_in
    });
    
    // Generate QR code as PNG buffer
    const qrBuffer = await QRCode.toBuffer(qrData, {
      type: 'png',
      width: 400,
      margin: 4,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="qr-${passId}.png"`);
    res.send(qrBuffer);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download full visitor pass with QR code as PNG
app.get('/api/visitors/:id/pass-download', async (req, res) => {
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
      checkIn: visitor.check_in
    });
    
    // Generate QR code
    const qrBuffer = await QRCode.toBuffer(qrData, {
      type: 'png',
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    // Create pass canvas
    const canvas = createCanvas(400, 700);
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 400, 700);
    
    // Header
    const gradient = ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, '#4f46e5');
    gradient.addColorStop(1, '#3b82f6');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 400, 100);
    
    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('VISITOR PASS', 200, 45);
    ctx.font = '16px Arial';
    ctx.fillText('Rathinam Portal', 200, 75);
    
    // Visitor photo placeholder
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.arc(200, 160, 40, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px Arial';
    ctx.fillText('Photo', 200, 165);
    
    // Visitor name
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(visitor.name, 200, 230);
    
    // Company
    ctx.fillStyle = '#6b7280';
    ctx.font = '16px Arial';
    ctx.fillText(visitor.company || 'N/A', 200, 255);
    
    // Load and draw QR code
    const { loadImage } = await import('canvas');
    const qrImage = await loadImage(qrBuffer);
    ctx.drawImage(qrImage, 100, 280, 200, 200);
    
    // QR label
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Arial';
    ctx.fillText('Scan to verify', 200, 500);
    
    // Pass details
    ctx.fillStyle = '#374151';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Purpose: ${visitor.purpose || 'N/A'}`, 30, 530);
    ctx.fillText(`Email: ${visitor.email || 'N/A'}`, 30, 550);
    ctx.fillText(`Phone: ${visitor.phone || 'N/A'}`, 30, 570);
    
    // Pass number
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Pass Number', 200, 610);
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(passId, 200, 635);
    
    // Valid until
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Arial';
    const validUntil = new Date(Date.now() + 8 * 3600 * 1000);
    ctx.fillText(`Valid until: ${validUntil.toLocaleString()}`, 200, 665);
    
    // Convert to PNG
    const passBuffer = canvas.toBuffer('image/png');
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="visitor-pass-${passId}.png"`);
    res.send(passBuffer);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
}).on('error', (err) => {
  console.error('❌ Server error:', err.message);
});
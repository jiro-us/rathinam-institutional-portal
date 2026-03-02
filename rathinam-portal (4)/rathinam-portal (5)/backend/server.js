const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const QRCode = require('qrcode');
const apiRoutes = require('./routes/api');
const { sendTokenEmail, sendOTPEmail } = require('./send-email');
const { createClient } = require('@supabase/supabase-js');

const app = express();

app.use(cors());
app.use(express.json());

// Supabase client for food token system
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || 'https://yyqbkbbzxvnpbkeyxglk.supabase.co',
  process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5cWJrYmJ6eHZucGJrZXl4Z2xrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MzczNTksImV4cCI6MjA3ODQxMzM1OX0.gmFVUeQmc-oDThmWNl6ZHixWLX2uoPgzdLMqUOFdGu4'
);

// API Routes
app.use('/api/qr', require('./routes/qrcode'));

// OTP Management for Student Email Verification
const otpStore = new Map();

app.post('/api/otp/send', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.endsWith('@rathinam.in')) {
      return res.json({ success: false, message: 'Invalid email address' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email, { otp, expires: Date.now() + 10 * 60 * 1000 });

    await sendOTPEmail(email, otp);
    
    res.json({ success: true, message: `OTP sent to ${email}` });
  } catch (error) {
    console.error('OTP send error:', error);
    res.json({ success: false, message: 'Failed to send OTP' });
  }
});

app.post('/api/otp/verify', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const stored = otpStore.get(email);

    if (!stored) {
      return res.json({ success: false, message: 'OTP not found or expired' });
    }

    if (Date.now() > stored.expires) {
      otpStore.delete(email);
      return res.json({ success: false, message: 'OTP expired' });
    }

    if (stored.otp !== otp) {
      return res.json({ success: false, message: 'Invalid OTP' });
    }

    otpStore.delete(email);
    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    console.error('OTP verify error:', error);
    res.json({ success: false, message: 'Verification failed' });
  }
});

app.use('/api', apiRoutes);

// Send token email endpoint
app.post('/api/send-token-email', async (req, res) => {
  try {
    const { to, tokenData, tokenHtml } = req.body;
    console.log('Sending email to:', to);
    console.log('Token data:', tokenData);
    
    const result = await sendTokenEmail(to, tokenData, tokenHtml);
    console.log('Email sent successfully:', result);
    
    res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('Email send error details:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to send email' });
  }
});

// Visitor API routes
app.get('/api/visitor/qr/generate', async (req, res) => {
  try {
    const { passId, name, vehicle, purpose } = req.query;
    
    if (!passId || !name) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const qrData = {
      passId,
      name,
      vehicle: vehicle || '',
      purpose: purpose || '',
      timestamp: new Date().toISOString()
    };

    const qrCodeBuffer = await QRCode.toBuffer(JSON.stringify(qrData));
    
    res.setHeader('Content-Type', 'image/png');
    res.send(qrCodeBuffer);
  } catch (error) {
    console.error('Visitor QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// PostgreSQL Connection (optional - fallback to mock data if not available)
let pool = null;
try {
  pool = new Pool({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'Gokul@396117',
    database: 'rathinam_portal'
  });
} catch (error) {
  console.log('⚠️ Database connection not available, using mock data');
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Root route
app.get('/', (req, res) => {
  res.send('✅ Rathinam Portal Backend is Running...');
});

// QR Code generation endpoint
app.get('/api/gate-pass/qr/generate', async (req, res) => {
  try {
    const { passId, name, type = 'visitor', data } = req.query;
    
    if (!passId || !name) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    let qrData;
    if (data) {
      qrData = JSON.parse(data);
    } else {
      qrData = {
        passId,
        name,
        type,
        timestamp: new Date().toISOString()
      };
    }

    const qrCodeBuffer = await QRCode.toBuffer(JSON.stringify(qrData));
    
    res.setHeader('Content-Type', 'image/png');
    res.send(qrCodeBuffer);
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Database check endpoint
app.get('/api/db/check', async (req, res) => {
  if (!pool) {
    return res.json({ 
      connected: false, 
      message: 'Database not configured, using mock data',
      tables: []
    });
  }

  try {
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    
    res.json({ 
      connected: true, 
      message: 'Database connected successfully',
      tables: result.rows.map(row => row.table_name)
    });
  } catch (error) {
    console.error('Database check error:', error);
    res.status(500).json({ 
      connected: false, 
      error: error.message,
      tables: []
    });
  }
});

// Vehicle QR endpoints
app.post('/api/vehicle-qr/save', async (req, res) => {
  if (!pool) {
    return res.status(500).json({ error: 'Database not available' });
  }

  try {
    const { employeeId, vehicleNumber, qrData } = req.body;
    await pool.query(
      'INSERT INTO vehicle_qr_codes (employee_id, vehicle_number, qr_data) VALUES ($1, $2, $3) ON CONFLICT (employee_id, vehicle_number) DO UPDATE SET qr_data = $3, created_at = CURRENT_TIMESTAMP',
      [employeeId, vehicleNumber, qrData]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving vehicle QR:', error);
    res.status(500).json({ error: 'Failed to save vehicle QR' });
  }
});

app.get('/api/vehicle-qr/list', async (req, res) => {
  if (!pool) {
    return res.json({ vehicles: [] });
  }

  try {
    const result = await pool.query('SELECT * FROM vehicle_qr_codes WHERE is_active = true ORDER BY created_at DESC');
    res.json({ vehicles: result.rows });
  } catch (error) {
    console.error('Error fetching vehicle QRs:', error);
    res.status(500).json({ error: 'Failed to fetch vehicle QRs', vehicles: [] });
  }
});

// Get all passes (with fallback)
app.get('/api/passes', async (req, res) => {
  if (!pool) {
    return res.json({
      message: 'Using mock data - database not connected',
      passes: []
    });
  }

  try {
    const result = await pool.query('SELECT * FROM passes ORDER BY created_at DESC LIMIT 10');
    res.json(result.rows);
  } catch (error) {
    console.error('Database query error:', error);
    res.status(500).json({ error: 'Database query failed', passes: [] });
  }
});

// Food User Management routes (using Supabase)
app.post('/api/food/users', async (req, res) => {
  try {
    const { username, password, email, role, department, is_enabled } = req.body;
    const { data, error } = await supabase.from('users').insert([{ username, password, email, role, department, is_enabled }]).select();
    if (error) throw error;
    res.json({ success: true, user: data[0] });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.put('/api/food/users/:id', async (req, res) => {
  try {
    const { username, password, email, role, department, is_enabled } = req.body;
    const { error } = await supabase.from('users').update({ username, password, email, role, department, is_enabled }).eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.delete('/api/food/users/:id', async (req, res) => {
  try {
    const { error } = await supabase.from('users').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.put('/api/food/users/:id/toggle', async (req, res) => {
  try {
    const { data: user } = await supabase.from('users').select('is_enabled').eq('id', req.params.id).single();
    const { error } = await supabase.from('users').update({ is_enabled: !user.is_enabled }).eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});



const PORT = process.env.PORT || 3002;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🗄️ Database check: http://localhost:${PORT}/api/db/check`);
  console.log(`🍽️ Food Token System: Supabase`);
  console.log(`🏛️ General Portal: PostgreSQL`);
});
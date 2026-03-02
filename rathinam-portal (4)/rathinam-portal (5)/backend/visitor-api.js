const express = require('express');
const { Pool } = require('pg');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'rathinam_portal',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432,
});

// Generate Pass ID
function generatePassId() {
    return 'V' + Math.floor(1000 + Math.random() * 9000);
}

// POST /visitor/create
router.post('/create', async (req, res) => {
    try {
        const { full_name, mobile, vehicle_number, meet_person, purpose, profile_photo, valid_to } = req.body;
        
        const pass_id = generatePassId();
        const token = uuidv4();
        const valid_from = new Date();
        const validTo = new Date(valid_to);
        
        const result = await pool.query(
            `INSERT INTO visitor_passes 
             (pass_id, full_name, mobile, vehicle_number, meet_person, purpose, profile_photo, token, valid_from, valid_to) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
             RETURNING *`,
            [pass_id, full_name, mobile, vehicle_number, meet_person, purpose, profile_photo, token, valid_from, validTo]
        );
        
        const visitor = result.rows[0];
        
        // Generate QR Code
        const qrUrl = `${req.protocol}://${req.get('host')}/pass/scan/${token}`;
        const qrBuffer = await QRCode.toBuffer(qrUrl, { width: 400, margin: 2 });
        
        // Save QR code as PNG
        const qrFileName = `qr_${pass_id}.png`;
        const qrPath = path.join(__dirname, '../public/qr', qrFileName);
        
        // Ensure directory exists
        const qrDir = path.dirname(qrPath);
        if (!fs.existsSync(qrDir)) {
            fs.mkdirSync(qrDir, { recursive: true });
        }
        
        fs.writeFileSync(qrPath, qrBuffer);
        
        const qr_png_url = `/visitor/qr/${pass_id}.png`;
        
        // Update with QR URL
        await pool.query(
            'UPDATE visitor_passes SET qr_png_url = $1 WHERE id = $2',
            [qr_png_url, visitor.id]
        );
        
        res.json({
            success: true,
            data: {
                ...visitor,
                qr_png_url,
                qr_download_url: `${req.protocol}://${req.get('host')}${qr_png_url}`
            }
        });
        
    } catch (error) {
        console.error('Error creating visitor pass:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /visitor/qr/:passId.png
router.get('/qr/:passId.png', (req, res) => {
    const { passId } = req.params;
    const qrPath = path.join(__dirname, '../public/qr', `qr_${passId}.png`);
    
    if (fs.existsSync(qrPath)) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="QR_${passId}.png"`);
        res.sendFile(qrPath);
    } else {
        res.status(404).json({ error: 'QR code not found' });
    }
});

// GET /qr/generate - Generate QR with encoded visitor details
router.get('/generate', async (req, res) => {
    try {
        const { passId, name, vehicle, purpose } = req.query;
        
        if (!passId || !name || !purpose) {
            return res.status(400).json({ error: 'Missing required parameters' });
        }
        
        const token = uuidv4();
        const qrData = JSON.stringify({ passId, name, vehicle: vehicle || '', purpose, token });
        
        const qrBuffer = await QRCode.toBuffer(qrData, { width: 400, margin: 2 });
        
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="VisitorPass-${passId}.png"`);
        res.send(qrBuffer);
        
    } catch (error) {
        console.error('Error generating QR code:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /pass/scan/:token
router.get('/scan/:token', async (req, res) => {
    try {
        const { token } = req.params;
        
        const result = await pool.query(
            'SELECT * FROM visitor_passes WHERE token = $1',
            [token]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Pass not found' });
        }
        
        const visitor = result.rows[0];
        const now = new Date();
        const isExpired = now > new Date(visitor.valid_to);
        
        res.json({
            success: true,
            data: {
                ...visitor,
                status: isExpired ? 'expired' : visitor.status,
                is_expired: isExpired
            }
        });
        
    } catch (error) {
        console.error('Error fetching visitor pass:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
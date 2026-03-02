const express = require('express');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// POST/GET /qr/generate - Generate PNG visitor pass with QR code
router.all('/generate', async (req, res) => {
    try {
        // Accept both query params (GET) and body params (POST)
        const params = req.method === 'GET' ? req.query : req.body;
        
        const {
            passId,
            name,
            mobile,
            vehicleNumber,
            purpose,
            whomToMeet,
            profilePicURL,
            checkInTime,
            validity
        } = params;

        // Validate required fields
        if (!passId || !name || !mobile || !purpose) {
            return res.status(400).json({ 
                error: 'Missing required fields: passId, name, mobile, purpose' 
            });
        }

        // Generate unique UUID token
        const token = uuidv4();

        // Create visitor data object with ALL details
        const visitorData = {
            passId,
            name,
            mobile,
            vehicleNumber: vehicleNumber || '',
            purpose,
            whomToMeet: whomToMeet || '',
            profilePicURL: profilePicURL || '',
            checkInTime: checkInTime || new Date().toISOString(),
            validity: validity || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            token,
            generatedAt: new Date().toISOString()
        };

        // Encode ALL visitor details as JSON string for QR
        const qrData = JSON.stringify(visitorData);

        // Generate 400px PNG QR code
        const qrBuffer = await QRCode.toBuffer(qrData, {
            width: 400,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });

        // Set headers for PNG download
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Disposition', `attachment; filename="VisitorPass-${passId}.png"`);
        res.setHeader('Content-Length', qrBuffer.length);

        // Send PNG buffer
        res.send(qrBuffer);

    } catch (error) {
        console.error('QR generation error:', error);
        res.status(500).json({ error: 'Failed to generate QR code' });
    }
});

module.exports = router;
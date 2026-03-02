const express = require("express");
const QRCode = require("qrcode");

const router = express.Router();

router.get("/generate", async (req, res) => {
    try {
        const { passId, name } = req.query;

        if (!passId || !name) {
            return res.status(400).json({ error: "passId and name are required" });
        }

        const qrData = JSON.stringify({ passId, name });

        const qrImage = await QRCode.toDataURL(qrData, { type: "image/png" });

        res.json({
            success: true,
            qrImage,
            passId,
            name
        });
    } catch (error) {
        console.error("QR error:", error);
        res.status(500).json({ error: "QR generation failed" });
    }
});

module.exports = router;

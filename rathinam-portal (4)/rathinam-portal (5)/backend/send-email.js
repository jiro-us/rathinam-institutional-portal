const nodemailer = require('nodemailer');

async function sendTokenEmail(to, tokenData, tokenHtml) {
    try {
        console.log('Creating transporter...');
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: 'jirous2021@gmail.com',
                pass: 'okajaqhmhappiunk'
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        console.log('Preparing email...');
        const mailOptions = {
            from: 'jirous2021@gmail.com',
            to: to,
            subject: `🎫 Food Token - ${tokenData.department} - ${tokenData.mealType}`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #4F46E5;">🎫 Food Token for ${tokenData.guestName}</h2>
                    <p>Dear ${tokenData.guestName},</p>
                    <p>Your food token has been generated successfully!</p>
                    <div style="background: #EEF2FF; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4F46E5;">
                        <p style="margin: 5px 0;"><strong>🍽️ Meal Type:</strong> ${tokenData.mealType}</p>
                        <p style="margin: 5px 0;"><strong>🏢 Department:</strong> ${tokenData.department}</p>
                        <p style="margin: 5px 0;"><strong>📝 Purpose:</strong> ${tokenData.purpose}</p>
                        <p style="margin: 5px 0;"><strong>🎫 Token ID:</strong> <code style="background: white; padding: 2px 6px; border-radius: 4px;">${tokenData.tokenId}</code></p>
                    </div>
                    <p><strong>📎 Please open the attached HTML file to view your token with QR code.</strong></p>
                    <p style="color: #64748b; font-size: 14px;">
                        📍 Instructions:<br/>
                        1. Open the attached file in your browser<br/>
                        2. Print or save it to your phone<br/>
                        3. Show it at the canteen<br/>
                        4. Enjoy your meal!
                    </p>
                    <p style="color: #64748b; font-size: 12px; margin-top: 20px;">⏰ Valid for today only</p>
                </div>
            `,
            attachments: [
                {
                    filename: `FoodToken_${tokenData.guestName.replace(/\s+/g, '_')}_${tokenData.tokenId}.html`,
                    content: tokenHtml,
                    contentType: 'text/html'
                }
            ]
        };

        console.log('Sending email...');
        const result = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully!');
        return result;
    } catch (error) {
        console.error('Error in sendTokenEmail:', error.message);
        throw error;
    }
}

async function sendOTPEmail(to, otp) {
    try {
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: 'jirous2021@gmail.com',
                pass: 'okajaqhmhappiunk'
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        const mailOptions = {
            from: 'jirous2021@gmail.com',
            to: to,
            subject: 'Email Verification - Rathinam Student Portal',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #4f46e5;">Email Verification</h2>
                    <p>Your verification code for Rathinam Student Portal:</p>
                    <div style="background: #eef2ff; padding: 30px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <h1 style="color: #4f46e5; font-size: 48px; margin: 0; letter-spacing: 8px;">${otp}</h1>
                    </div>
                    <p>This code will expire in 10 minutes.</p>
                    <p style="color: #64748b; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
                </div>
            `
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('OTP email sent successfully to:', to);
        return result;
    } catch (error) {
        console.error('Error sending OTP email:', error.message);
        throw error;
    }
}

module.exports = { sendTokenEmail, sendOTPEmail };

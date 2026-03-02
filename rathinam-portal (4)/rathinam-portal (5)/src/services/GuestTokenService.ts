export interface GuestToken {
    id: string;
    guestName: string;
    guestPhone: string;
    guestEmail?: string;
    purpose: string;
    distributedBy: string;
    distributedAt: string;
    tokenId: string;
    mealType: string;
    department: string;
}

export class GuestTokenService {
    private static readonly SERVER_URL = 'http://localhost:3002';

    static async generateTokenPDF(tokenData: any): Promise<Blob> {
        const QRCode = (await import('qrcode')).default;
        
        // Generate QR code as data URL
        const qrDataUrl = await QRCode.toDataURL(JSON.stringify({
            tokenId: tokenData.tokenId,
            guestName: tokenData.guestName,
            mealType: tokenData.mealType,
            department: tokenData.department
        }), { width: 300, margin: 2 });

        // Create HTML for the token
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                    .token { border: 3px solid #4F46E5; border-radius: 15px; padding: 30px; max-width: 400px; margin: 0 auto; background: white; }
                    .header { text-align: center; background: #4F46E5; color: white; padding: 20px; margin: -30px -30px 20px -30px; border-radius: 12px 12px 0 0; }
                    .qr { text-align: center; margin: 20px 0; }
                    .qr img { width: 250px; height: 250px; }
                    .details { margin: 20px 0; }
                    .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #E5E7EB; }
                    .label { font-weight: bold; color: #6B7280; }
                    .value { color: #111827; }
                    .footer { text-align: center; margin-top: 20px; padding-top: 20px; border-top: 2px solid #E5E7EB; color: #6B7280; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="token">
                    <div class="header">
                        <h1 style="margin: 0; font-size: 24px;">🎫 FOOD TOKEN</h1>
                        <p style="margin: 5px 0 0 0; font-size: 14px;">Rathinam College</p>
                    </div>
                    <div class="qr">
                        <img src="${qrDataUrl}" alt="QR Code" />
                    </div>
                    <div class="details">
                        <div class="detail-row">
                            <span class="label">Guest Name:</span>
                            <span class="value">${tokenData.guestName}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Meal Type:</span>
                            <span class="value">${tokenData.mealType}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Department:</span>
                            <span class="value">${tokenData.department}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Purpose:</span>
                            <span class="value">${tokenData.purpose}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Token ID:</span>
                            <span class="value" style="font-family: monospace;">${tokenData.tokenId}</span>
                        </div>
                    </div>
                    <div class="footer">
                        <p><strong>Instructions:</strong></p>
                        <p>1. Show this token at the canteen<br/>2. Staff will scan the QR code<br/>3. Enjoy your meal!</p>
                        <p style="margin-top: 10px;">⏰ Valid for today only</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        // Convert HTML to blob (for download)
        return new Blob([html], { type: 'text/html' });
    }

    static async sendTokenViaEmail(email: string, tokenData: any): Promise<boolean> {
        console.log('🔍 SERVER_URL:', this.SERVER_URL);
        console.log('📧 Sending email to:', email);
        
        try {
            // Generate token HTML
            const tokenBlob = await this.generateTokenPDF(tokenData);
            const tokenHtml = await tokenBlob.text();
            
            const url = `${this.SERVER_URL}/api/send-token-email`;
            console.log('📡 Calling:', url);
            
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    to: email, 
                    tokenData,
                    tokenHtml 
                })
            });
            
            console.log('📬 Response status:', response.status);
            const responseText = await response.text();
            console.log('📬 Response body:', responseText);
            
            if (response.ok) {
                console.log('✅ Email sent successfully');
                return true;
            } else {
                console.error('❌ Email failed:', responseText);
                return false;
            }
        } catch (error) {
            console.error('❌ Email error:', error);
            return false;
        }
    }

    static async sendTokenViaWhatsApp(phone: string, tokenData: any): Promise<boolean> {
        try {
            // Generate and download the token
            const tokenBlob = await this.generateTokenPDF(tokenData);
            const url = URL.createObjectURL(tokenBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `FoodToken_${tokenData.guestName.replace(/\s+/g, '_')}_${tokenData.tokenId}.html`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            // Open WhatsApp with simplified message
            const message = `🎫 *RATHINAM FOOD TOKEN*\n\n👤 Guest: *${tokenData.guestName}*\n🍽️ Meal: *${tokenData.mealType}*\n🏢 Department: *${tokenData.department}*\n\n📋 Token ID: \`${tokenData.tokenId}\`\n\n📍 Show this at the canteen to get your meal.\n⏰ Valid for today only.\n\n🏫 Rathinam College Food Services`;
            
            const whatsappUrl = `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
            
            setTimeout(() => {
                window.open(whatsappUrl, '_blank');
            }, 500);
            
            console.log('✅ Token downloaded and WhatsApp opened');
            return true;
        } catch (error) {
            console.error('❌ WhatsApp error:', error);
            return false;
        }
    }

    static async checkServerStatus(): Promise<{ email: boolean; whatsapp: boolean }> {
        try {
            const response = await fetch(`${this.SERVER_URL}/api/status`);
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.error('Server status check failed:', error);
        }
        return { email: false, whatsapp: false };
    }
}

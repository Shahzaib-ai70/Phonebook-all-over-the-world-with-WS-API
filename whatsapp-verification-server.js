const { Client, LocalAuth } = require('whatsapp-web.js');
const express = require('express');
const cors = require('cors');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// WhatsApp Client Setup with Real Authentication
const client = new Client({
    authStrategy: new LocalAuth({
        clientId: "whatsapp-pro-client"
    }),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

let isWhatsAppReady = false;
let qrCodeData = null;

// WhatsApp Events
client.on('qr', (qr) => {
    console.log('🔐 WhatsApp QR Code Required:');
    qrcode.generate(qr, {small: true});
    qrCodeData = qr;
    console.log('📱 Scan QR code with your WhatsApp to authenticate');
    console.log('🌐 Or visit: http://localhost:8000/qr to see QR in browser');
});

client.on('ready', () => {
    console.log('✅ WhatsApp Client is ready!');
    console.log('🚀 Real WhatsApp verification now active');
    isWhatsAppReady = true;
    qrCodeData = null;
});

client.on('authenticated', () => {
    console.log('🔓 WhatsApp Authentication successful');
});

client.on('auth_failure', () => {
    console.log('❌ WhatsApp Authentication failed');
});

client.on('disconnected', (reason) => {
    console.log('📴 WhatsApp disconnected:', reason);
    isWhatsAppReady = false;
});

// Enhanced Number Database with persistent storage
class EnhancedNumberDatabase {
    constructor() {
        this.dbFile = 'whatsapp-verified-numbers.json';
        this.data = this.loadDatabase();
    }
    
    loadDatabase() {
        try {
            if (fs.existsSync(this.dbFile)) {
                return JSON.parse(fs.readFileSync(this.dbFile, 'utf8'));
            }
        } catch (error) {
            console.log('Creating new database file...');
        }
        return { verified: {}, lastChecked: {}, stats: { total: 0, verified: 0, accuracy: 0 } };
    }
    
    saveDatabase() {
        try {
            fs.writeFileSync(this.dbFile, JSON.stringify(this.data, null, 2));
        } catch (error) {
            console.error('Error saving database:', error);
        }
    }
    
    isNumberVerified(number) {
        const cleanNumber = this.cleanNumber(number);
        return this.data.verified[cleanNumber] === true;
    }
    
    isNumberInvalid(number) {
        const cleanNumber = this.cleanNumber(number);
        return this.data.verified[cleanNumber] === false;
    }
    
    addVerifiedNumber(number, isValid, country) {
        const cleanNumber = this.cleanNumber(number);
        this.data.verified[cleanNumber] = isValid;
        this.data.lastChecked[cleanNumber] = {
            date: new Date().toISOString(),
            country: country,
            valid: isValid
        };
        
        this.data.stats.total++;
        if (isValid) this.data.stats.verified++;
        this.data.stats.accuracy = (this.data.stats.verified / this.data.stats.total) * 100;
        
        this.saveDatabase();
    }
    
    cleanNumber(number) {
        return number.replace(/[^\d]/g, '');
    }
    
    getStats() {
        return this.data.stats;
    }
}

const numberDB = new EnhancedNumberDatabase();

// Real WhatsApp Number Verification Function
async function verifyWhatsAppNumber(phoneNumber) {
    if (!isWhatsAppReady) {
        throw new Error('WhatsApp client not ready. Please scan QR code first.');
    }
    
    try {
        const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
        
        // Check if already verified
        if (numberDB.isNumberVerified(cleanNumber)) {
            return { hasWhatsApp: true, cached: true };
        }
        if (numberDB.isNumberInvalid(cleanNumber)) {
            return { hasWhatsApp: false, cached: true };
        }
        
        // Real WhatsApp verification using WhatsApp Web API
        const numberId = cleanNumber + '@c.us';
        
        // Check if the number is registered on WhatsApp
        const isRegistered = await client.isRegisteredUser(numberId);
        
        if (isRegistered) {
            // Additional verification: try to get contact info
            try {
                const contact = await client.getContactById(numberId);
                const hasWhatsApp = contact && !contact.isBlocked;
                
                // Store result in database
                numberDB.addVerifiedNumber(phoneNumber, hasWhatsApp, 'unknown');
                
                return { 
                    hasWhatsApp, 
                    cached: false, 
                    contact: contact ? {
                        name: contact.name || contact.pushname,
                        isBlocked: contact.isBlocked,
                        isBusiness: contact.isBusiness
                    } : null 
                };
            } catch (contactError) {
                // Even if we can't get contact details, the number is registered
                numberDB.addVerifiedNumber(phoneNumber, true, 'unknown');
                return { hasWhatsApp: true, cached: false, contact: null };
            }
        } else {
            // Number is not registered on WhatsApp
            numberDB.addVerifiedNumber(phoneNumber, false, 'unknown');
            return { hasWhatsApp: false, cached: false };
        }
        
    } catch (error) {
        console.error('WhatsApp verification error:', error.message);
        throw new Error(`Verification failed: ${error.message}`);
    }
}

// API Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'phonebook-web.html'));
});

app.get('/qr', (req, res) => {
    if (qrCodeData) {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>WhatsApp QR Code</title>
                <style>
                    body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                    .qr-container { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); display: inline-block; }
                    h1 { color: #25D366; }
                </style>
                <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js"></script>
            </head>
            <body>
                <h1>🔐 WhatsApp Authentication</h1>
                <div class="qr-container">
                    <canvas id="qr-canvas"></canvas>
                </div>
                <p>📱 Scan this QR code with your WhatsApp mobile app</p>
                <p>🔄 Page will auto-refresh when authenticated</p>
                <script>
                    QRCode.toCanvas(document.getElementById('qr-canvas'), '${qrCodeData}', {width: 256});
                    setTimeout(() => location.reload(), 5000);
                </script>
            </body>
            </html>
        `);
    } else if (isWhatsAppReady) {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head><title>WhatsApp Ready</title></head>
            <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h1 style="color: #25D366;">✅ WhatsApp Connected!</h1>
                <p>🚀 Real WhatsApp verification is now active</p>
                <p><a href="/">← Back to Generator</a></p>
            </body>
            </html>
        `);
    } else {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head><title>WhatsApp Connecting</title></head>
            <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h1>🔄 Connecting to WhatsApp...</h1>
                <p>Please wait while we establish connection</p>
                <script>setTimeout(() => location.reload(), 3000);</script>
            </body>
            </html>
        `);
    }
});

app.get('/status', (req, res) => {
    res.json({ 
        whatsappReady: isWhatsAppReady,
        needsQR: !!qrCodeData,
        stats: numberDB.getStats()
    });
});

// Real WhatsApp verification endpoint
app.post('/verify-whatsapp', async (req, res) => {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber) {
        return res.status(400).json({ error: 'Phone number required' });
    }
    
    if (!isWhatsAppReady) {
        return res.status(503).json({ 
            error: 'WhatsApp not ready',
            needsAuth: true,
            qrUrl: '/qr'
        });
    }
    
    try {
        const result = await verifyWhatsAppNumber(phoneNumber);
        res.json({
            phoneNumber,
            ...result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ 
            error: error.message,
            phoneNumber 
        });
    }
});

// Bulk verification endpoint for high accuracy
app.post('/verify-bulk', async (req, res) => {
    const { phoneNumbers } = req.body;
    
    if (!Array.isArray(phoneNumbers) || phoneNumbers.length === 0) {
        return res.status(400).json({ error: 'Phone numbers array required' });
    }
    
    if (!isWhatsAppReady) {
        return res.status(503).json({ 
            error: 'WhatsApp not ready',
            needsAuth: true 
        });
    }
    
    const results = [];
    let verified = 0;
    
    for (const phoneNumber of phoneNumbers) {
        try {
            const result = await verifyWhatsAppNumber(phoneNumber);
            results.push({
                phoneNumber,
                ...result
            });
            
            if (result.hasWhatsApp) verified++;
            
            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));
            
        } catch (error) {
            results.push({
                phoneNumber,
                hasWhatsApp: false,
                error: error.message,
                cached: false
            });
        }
    }
    
    const accuracy = (verified / phoneNumbers.length) * 100;
    
    res.json({
        results,
        summary: {
            total: phoneNumbers.length,
            verified,
            accuracy: Math.round(accuracy * 100) / 100,
            timestamp: new Date().toISOString()
        }
    });
});

// Export verified numbers
app.get('/export/:format', (req, res) => {
    const format = req.params.format.toLowerCase();
    const stats = numberDB.getStats();
    const verifiedNumbers = Object.keys(numberDB.data.verified)
        .filter(num => numberDB.data.verified[num])
        .map(num => {
            const info = numberDB.data.lastChecked[num];
            return {
                number: '+' + num,
                country: info?.country || 'Unknown',
                verifiedDate: info?.date || 'Unknown'
            };
        });
    
    const timestamp = new Date().toISOString().split('T')[0];
    
    switch (format) {
        case 'json':
            res.setHeader('Content-Disposition', `attachment; filename="whatsapp-verified-${timestamp}.json"`);
            res.setHeader('Content-Type', 'application/json');
            res.json({ verifiedNumbers, stats, exportDate: timestamp });
            break;
            
        case 'csv':
            res.setHeader('Content-Disposition', `attachment; filename="whatsapp-verified-${timestamp}.csv"`);
            res.setHeader('Content-Type', 'text/csv');
            
            let csv = 'Phone Number,Country,Verified Date\n';
            verifiedNumbers.forEach(item => {
                csv += `${item.number},${item.country},${item.verifiedDate}\n`;
            });
            res.send(csv);
            break;
            
        case 'txt':
            res.setHeader('Content-Disposition', `attachment; filename="whatsapp-verified-${timestamp}.txt"`);
            res.setHeader('Content-Type', 'text/plain');
            
            let txt = `WhatsApp Verified Numbers - ${timestamp}\n`;
            txt += `Total Verified: ${verifiedNumbers.length}\n`;
            txt += `Accuracy: ${stats.accuracy.toFixed(2)}%\n\n`;
            verifiedNumbers.forEach(item => {
                txt += `${item.number}\n`;
            });
            res.send(txt);
            break;
            
        default:
            res.status(400).json({ error: 'Invalid format. Use json, csv, or txt' });
    }
});

// Initialize WhatsApp client
console.log('🚀 Starting WhatsApp Professional Verification Server...');
console.log('📱 Initializing WhatsApp Web connection...');

client.initialize();

const PORT = 8000;
app.listen(PORT, () => {
    console.log(`🌐 Server running at http://localhost:${PORT}`);
    console.log('📊 Database loaded:', numberDB.getStats());
    console.log('🔐 Waiting for WhatsApp authentication...');
});
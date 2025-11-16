const http = require('http');
const fs = require('fs');
const path = require('path');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

console.log('🚀 Starting REAL WhatsApp Number Generator...');
console.log('📱 This will connect DIRECTLY to WhatsApp Web\n');

// WhatsApp Client
let client = null;
let isConnected = false;
let qrData = null;
let generatedNumbers = [];

// Country data for generation
const countryData = {
    'US': { code: '+1', pattern: 'XXX-XXX-XXXX', area: [201, 202, 203, 205, 206, 207, 208, 209, 210, 212] },
    'UK': { code: '+44', pattern: '201X XXXXXX', area: [201, 111, 121, 131, 141, 151, 161, 171] },
    'BR': { code: '+55', pattern: 'XX XXXXX-XXXX', area: [11, 21, 31, 41, 51, 61, 71, 81, 85] },
    'IN': { code: '+91', pattern: 'XXXXX XXXXX', area: [98, 99, 97, 96, 95, 94, 93, 92, 90] },
    'DE': { code: '+49', pattern: 'XXX XXXXXXX', area: [201, 202, 203, 204, 205, 206, 211, 212] },
    'FR': { code: '+33', pattern: 'X XX XX XX XX', area: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
    'IT': { code: '+39', pattern: 'XXX XXXX XXXX', area: [10, 11, 12, 13, 14, 15, 16, 17] },
    'ES': { code: '+34', pattern: 'XXX XXXX XXXX', area: [91, 92, 93, 94, 95, 96, 97, 98] },
    'MX': { code: '+52', pattern: 'XXX XXX XXXX', area: [55, 56, 57, 58, 59, 64, 65, 66] },
    'AU': { code: '+61', pattern: 'X XXXX XXXX', area: [2, 3, 7, 8] }
};

// Initialize WhatsApp Client
function initWhatsApp() {
    console.log('📱 Initializing WhatsApp Web Client...');
    
    client = new Client({
        authStrategy: new LocalAuth({ clientId: 'real-whatsapp-generator' }),
        puppeteer: {
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--single-process'
            ]
        },
        restartOnAuthFail: true,
        qrTimeoutMs: 60000
    });

    // QR Code
    client.on('qr', (qr) => {
        console.log('\n🔐 SCAN THIS QR CODE WITH YOUR WHATSAPP MOBILE:\n');
        qrcode.generate(qr, { small: true });
        qrData = qr;
    });

    // Connected
    client.on('ready', () => {
        console.log('\n✅ WHATSAPP CONNECTED SUCCESSFULLY!');
        console.log('🎯 You can now generate REAL WhatsApp active numbers\n');
        isConnected = true;
    });

    // Authenticated
    client.on('authenticated', () => {
        console.log('✅ Authentication successful');
        qrData = null;
    });

    // Disconnected
    client.on('disconnected', () => {
        console.log('📴 WhatsApp disconnected');
        isConnected = false;
    });

    client.initialize();
}

// Generate and verify real WhatsApp numbers
async function generateRealNumbers(country, quantity) {
    if (!isConnected || !client) {
        return { error: 'WhatsApp not connected. Scan QR code first.' };
    }

    const countryInfo = countryData[country];
    if (!countryInfo) {
        return { error: `Country ${country} not supported` };
    }

    const verified = [];
    const checked = [];

    console.log(`\n📱 Generating ${quantity} real WhatsApp numbers for ${country}...`);

    for (let i = 0; i < quantity; i++) {
        const number = generateNumber(countryInfo);
        checked.push(number);

        try {
            // Check if number has WhatsApp
            const hasWhatsApp = await checkWhatsAppReal(number);

            if (hasWhatsApp) {
                verified.push(number);
                console.log(`✅ ${number} - HAS WHATSAPP`);
            } else {
                console.log(`❌ ${number} - No WhatsApp`);
            }
        } catch (error) {
            console.log(`⚠️ ${number} - Check failed:`, error.message);
        }

        // Delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1500));
    }

    generatedNumbers = verified;

    return {
        country: country,
        total_generated: checked.length,
        verified_active: verified.length,
        accuracy: ((verified.length / checked.length) * 100).toFixed(1) + '%',
        numbers: verified
    };
}

// Generate a random number for the country
function generateNumber(countryInfo) {
    const area = countryInfo.area[Math.floor(Math.random() * countryInfo.area.length)];
    const local = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
    return countryInfo.code + area + local;
}

// Check if a number has WhatsApp (REAL check)
async function checkWhatsAppReal(phoneNumber) {
    try {
        const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
        const numberId = cleanNumber + '@c.us';

        // Real WhatsApp API check
        const isRegistered = await client.isRegisteredUser(numberId);

        if (isRegistered) {
            try {
                const contact = await client.getContactById(numberId);
                return contact && !contact.isBlocked;
            } catch (e) {
                return isRegistered; // If we can check registration, it's valid
            }
        }

        return false;
    } catch (error) {
        console.error('Check error:', error.message);
        return false;
    }
}

// HTTP Server
const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Main page
    if (req.url === '/') {
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
        res.end(getMainPage());
        return;
    }

    // QR Code page
    if (req.url === '/qr') {
        res.writeHead(200, {'Content-Type': 'text/html'});
        res.end(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>WhatsApp Authentication</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        height: 100vh;
                        margin: 0;
                        color: white;
                    }
                    .container {
                        background: rgba(255,255,255,0.95);
                        padding: 40px;
                        border-radius: 15px;
                        text-align: center;
                        color: #333;
                        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                    }
                    h1 { color: #25D366; margin: 0 0 20px 0; }
                    .status { font-size: 18px; margin: 20px 0; }
                    .status.connected { color: #25D366; }
                    .status.waiting { color: #ff9800; }
                    .qr { margin: 20px 0; }
                    .refresh { 
                        background: #25D366;
                        color: white;
                        border: none;
                        padding: 10px 20px;
                        border-radius: 5px;
                        cursor: pointer;
                        margin-top: 20px;
                    }
                    .info {
                        background: #f0f8ff;
                        padding: 15px;
                        border-radius: 8px;
                        margin: 20px 0;
                        font-size: 14px;
                    }
                </style>
                <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js"><\/script>
            </head>
            <body>
                <div class="container">
                    <h1>📱 WhatsApp Authentication</h1>
                    <div class="status ${isConnected ? 'connected' : 'waiting'}">
                        ${isConnected ? '✅ CONNECTED' : '🔄 WAITING FOR SCAN'}
                    </div>
                    ${isConnected ? `
                        <div style="color: #25D366; font-size: 24px;">✅ WhatsApp Ready!</div>
                        <p>You can now generate REAL WhatsApp active numbers</p>
                        <a href="/" style="background: #25D366; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; display: inline-block; margin-top: 20px;">
                            ← Back to Generator
                        </a>
                    ` : `
                        <div class="qr" id="qr"></div>
                        <div class="info">
                            📱 Scan this QR code with your WhatsApp app<br>
                            <strong>DO NOT take a screenshot</strong>
                        </div>
                        <button class="refresh" onclick="location.reload()">🔄 Refresh</button>
                    `}
                </div>
                <script>
                    if ('${qrData}' && '${qrData}' !== 'null') {
                        QRCode.toCanvas(document.getElementById('qr'), '${qrData}', {width: 250});
                    }
                    // Auto refresh every 5 seconds
                    setInterval(() => location.reload(), 5000);
                <\/script>
            </body>
            </html>
        `);
        return;
    }

    // Status API
    if (req.url === '/status') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({
            connected: isConnected,
            message: isConnected ? 'Ready to generate numbers' : 'Scan QR code to connect',
            qrUrl: '/qr'
        }));
        return;
    }

    // Generate API
    if (req.url === '/generate' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            const { country, quantity } = JSON.parse(body);
            const result = await generateRealNumbers(country, parseInt(quantity));
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify(result));
        });
        return;
    }

    // Export numbers
    if (req.url === '/export-csv') {
        res.setHeader('Content-Disposition', 'attachment; filename="whatsapp-verified.csv"');
        res.setHeader('Content-Type', 'text/csv');
        let csv = 'WhatsApp Number,Country,Verified Date\n';
        generatedNumbers.forEach(num => {
            csv += `${num},Verified,${new Date().toISOString()}\n`;
        });
        res.end(csv);
        return;
    }

    res.writeHead(404);
    res.end('Not found');
});

function getMainPage() {
    return `
<!DOCTYPE html>
<html>
<head>
    <title>WhatsApp Number Generator - REAL WHATSAPP CONNECTION</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
        }
        header {
            background: white;
            padding: 30px;
            border-radius: 15px;
            margin-bottom: 30px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            text-align: center;
        }
        header h1 {
            color: #25D366;
            font-size: 32px;
            margin-bottom: 10px;
        }
        header p {
            color: #666;
            font-size: 16px;
        }
        .status {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            text-align: center;
            font-size: 18px;
            font-weight: bold;
        }
        .status.connected { background: #d4edda; color: #155724; border: 2px solid #28a745; }
        .status.disconnected { background: #f8d7da; color: #721c24; border: 2px solid #f5c6cb; }
        .main-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin-bottom: 30px;
        }
        .card {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        .card h2 {
            color: #25D366;
            margin-bottom: 20px;
            font-size: 24px;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            margin-bottom: 8px;
            color: #333;
            font-weight: 600;
        }
        select, input {
            width: 100%;
            padding: 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 16px;
        }
        select:focus, input:focus {
            outline: none;
            border-color: #25D366;
        }
        button {
            width: 100%;
            padding: 15px;
            background: #25D366;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.3s;
        }
        button:hover {
            background: #1fb854;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(37, 211, 102, 0.4);
        }
        button:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
        }
        .auth-button {
            background: #667eea;
            margin-bottom: 20px;
        }
        .auth-button:hover {
            background: #5568d3;
        }
        .results {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            display: none;
        }
        .results.show { display: block; }
        .result-item {
            background: #f5f5f5;
            padding: 12px;
            margin: 10px 0;
            border-radius: 8px;
            font-family: monospace;
            font-weight: bold;
            color: #25D366;
            border-left: 4px solid #25D366;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin: 20px 0;
        }
        .stat {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
        }
        .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #25D366;
        }
        .stat-label {
            font-size: 12px;
            color: #666;
            margin-top: 5px;
        }
        .loading {
            text-align: center;
            padding: 20px;
            display: none;
        }
        .spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #25D366;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
            .main-content { grid-template-columns: 1fr; }
            .stats { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>📱 WhatsApp Number Generator</h1>
            <p>REAL WhatsApp Connection - Generate Verified Active Numbers</p>
        </header>

        <div class="status" id="status">
            <span id="statusText">🔄 Checking connection...</span>
        </div>

        <div class="main-content">
            <div class="card">
                <h2>🔐 Authentication</h2>
                <button class="auth-button" onclick="openQR()">
                    🔑 Connect WhatsApp
                </button>
                <div id="authStatus" style="padding: 15px; background: #f5f5f5; border-radius: 8px; text-align: center;">
                    ⏳ Checking...
                </div>
            </div>

            <div class="card">
                <h2>⚙️ Generate Numbers</h2>
                <div class="form-group">
                    <label>📍 Select Country</label>
                    <select id="country">
                        <option value="US">🇺🇸 United States</option>
                        <option value="UK">🇬🇧 United Kingdom</option>
                        <option value="BR">🇧🇷 Brazil</option>
                        <option value="IN">🇮🇳 India</option>
                        <option value="DE">🇩🇪 Germany</option>
                        <option value="FR">🇫🇷 France</option>
                        <option value="IT">🇮🇹 Italy</option>
                        <option value="ES">🇪🇸 Spain</option>
                        <option value="MX">🇲🇽 Mexico</option>
                        <option value="AU">🇦🇺 Australia</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>📊 Quantity</label>
                    <input type="number" id="quantity" value="10" min="1" max="100">
                </div>
                <button onclick="generateNumbers()" id="generateBtn">
                    🚀 Generate REAL Numbers
                </button>
            </div>
        </div>

        <div class="loading" id="loading">
            <div class="spinner"></div>
            <p id="loadingText">Generating and verifying numbers...</p>
        </div>

        <div class="results" id="results">
            <h2>✅ Results</h2>
            <div class="stats">
                <div class="stat">
                    <div class="stat-value" id="totalStat">0</div>
                    <div class="stat-label">Total Generated</div>
                </div>
                <div class="stat">
                    <div class="stat-value" id="verifiedStat">0</div>
                    <div class="stat-label">Verified Active</div>
                </div>
                <div class="stat">
                    <div class="stat-value" id="accuracyStat">0%</div>
                    <div class="stat-label">Accuracy Rate</div>
                </div>
            </div>
            <div id="numbersList"></div>
            <button onclick="exportNumbers()" style="margin-top: 20px;">
                📥 Export as CSV
            </button>
        </div>
    </div>

    <script>
        // Check connection status
        async function checkStatus() {
            try {
                const response = await fetch('/status');
                const data = await response.json();
                
                const statusEl = document.getElementById('status');
                const authStatusEl = document.getElementById('authStatus');
                const generateBtn = document.getElementById('generateBtn');
                
                if (data.connected) {
                    statusEl.className = 'status connected';
                    statusEl.innerHTML = '✅ WhatsApp Connected - Ready to generate!';
                    authStatusEl.innerHTML = '✅ Connected and Ready';
                    authStatusEl.style.background = '#d4edda';
                    authStatusEl.style.color = '#155724';
                    generateBtn.disabled = false;
                } else {
                    statusEl.className = 'status disconnected';
                    statusEl.innerHTML = '❌ WhatsApp Not Connected - Scan QR to connect';
                    authStatusEl.innerHTML = '❌ Not Connected - Click button to authenticate';
                    authStatusEl.style.background = '#f8d7da';
                    authStatusEl.style.color = '#721c24';
                    generateBtn.disabled = true;
                }
            } catch (e) {
                console.error('Status check error:', e);
            }
        }

        // Open QR page
        function openQR() {
            window.open('/qr', '_blank', 'width=600,height=700');
            // Check status every 2 seconds
            setInterval(checkStatus, 2000);
        }

        // Generate numbers
        async function generateNumbers() {
            const country = document.getElementById('country').value;
            const quantity = document.getElementById('quantity').value;
            const loading = document.getElementById('loading');
            const results = document.getElementById('results');
            const generateBtn = document.getElementById('generateBtn');

            loading.style.display = 'block';
            results.classList.remove('show');
            generateBtn.disabled = true;

            try {
                const response = await fetch('/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ country, quantity })
                });

                const data = await response.json();

                if (data.error) {
                    alert('Error: ' + data.error);
                    loading.style.display = 'none';
                    generateBtn.disabled = false;
                    return;
                }

                // Display results
                document.getElementById('totalStat').textContent = data.total_generated;
                document.getElementById('verifiedStat').textContent = data.verified_active;
                document.getElementById('accuracyStat').textContent = data.accuracy;

                let html = '';
                data.numbers.forEach(num => {
                    html += '<div class="result-item">✅ ' + num + '</div>';
                });
                document.getElementById('numbersList').innerHTML = html;

                results.classList.add('show');
                loading.style.display = 'none';
                generateBtn.disabled = false;

                window.generatedNumbers = data.numbers;
            } catch (error) {
                alert('Error: ' + error.message);
                loading.style.display = 'none';
                generateBtn.disabled = false;
            }
        }

        // Export numbers
        function exportNumbers() {
            if (!window.generatedNumbers || window.generatedNumbers.length === 0) {
                alert('No numbers to export');
                return;
            }
            window.location.href = '/export-csv';
        }

        // Initial status check
        checkStatus();
        setInterval(checkStatus, 5000);
    </script>
</body>
</html>
    `;
}

// Start server
const PORT = 8000;
server.listen(PORT, () => {
    console.log('\n========================================');
    console.log('✅ SERVER RUNNING AT: http://localhost:' + PORT);
    console.log('========================================\n');
    console.log('📱 WhatsApp Generator Interface: http://localhost:' + PORT);
    console.log('🔐 Scan QR at: http://localhost:' + PORT + '/qr\n');
    console.log('TO GET STARTED:');
    console.log('1. Open http://localhost:' + PORT);
    console.log('2. Click "Connect WhatsApp"');
    console.log('3. Scan QR code with your phone');
    console.log('4. Generate REAL verified numbers\n');
    
    // Initialize WhatsApp client
    setTimeout(() => {
        initWhatsApp();
    }, 1000);
});

process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    if (client) client.destroy();
    process.exit(0);
});

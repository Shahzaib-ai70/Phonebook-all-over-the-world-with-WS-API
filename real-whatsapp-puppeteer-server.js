const http = require('http');
const fs = require('fs');
const path = require('path');
const { RealWhatsAppController, RealNumberGenerator } = require('./real-whatsapp-automation');

console.log('🚀 Starting REAL WhatsApp Web Server with Puppeteer Integration...');

// Initialize real WhatsApp controller
const whatsappController = new RealWhatsAppController();
const numberGenerator = new RealNumberGenerator();

let serverState = {
    whatsappReady: false,
    qrCode: null,
    isConnecting: false,
    lastError: null,
    connectedUser: null
};

// WhatsApp event handlers
whatsappController.onQR((qr) => {
    console.log('📱 QR Code received from REAL WhatsApp Web');
    serverState.qrCode = qr;
    serverState.isConnecting = true;
});

whatsappController.onReady(() => {
    console.log('✅ REAL WhatsApp Web connection established!');
    serverState.whatsappReady = true;
    serverState.isConnecting = false;
    serverState.qrCode = null;
    
    const clientInfo = whatsappController.getClientInfo();
    if (clientInfo && clientInfo.clientInfo) {
        serverState.connectedUser = clientInfo.clientInfo.wid.user;
        console.log('👤 Connected as:', serverState.connectedUser);
    }
});

whatsappController.onDisconnected((reason) => {
    console.log('🔌 WhatsApp Web disconnected:', reason);
    serverState.whatsappReady = false;
    serverState.isConnecting = false;
    serverState.qrCode = null;
    serverState.connectedUser = null;
});

// HTTP Server
const server = http.createServer(async (req, res) => {
    console.log('🌐 Request:', req.method, req.url);
    
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Serve main HTML page
    if (req.url === '/' || req.url === '/index.html') {
        const htmlPath = path.join(__dirname, 'real-whatsapp-interface.html');
        
        try {
            const htmlContent = await generateDynamicHTML();
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(htmlContent);
        } catch (error) {
            console.error('❌ Error generating HTML:', error);
            res.writeHead(500, {'Content-Type': 'text/plain'});
            res.end('Error loading the app');
        }
    }
    // WhatsApp status API
    else if (req.url === '/api/whatsapp/status') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({
            connected: serverState.whatsappReady,
            connecting: serverState.isConnecting,
            hasQR: serverState.qrCode !== null,
            qrCode: serverState.qrCode,
            connectedUser: serverState.connectedUser,
            lastError: serverState.lastError,
            timestamp: new Date().toISOString()
        }));
    }
    // Connect WhatsApp
    else if (req.url === '/api/whatsapp/connect' && req.method === 'POST') {
        try {
            if (serverState.whatsappReady) {
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: true,
                    message: 'WhatsApp already connected',
                    connectedUser: serverState.connectedUser
                }));
                return;
            }
            
            if (serverState.isConnecting) {
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: true,
                    message: 'Connection already in progress',
                    qrCode: serverState.qrCode
                }));
                return;
            }
            
            console.log('🔄 Initializing REAL WhatsApp Web connection...');
            serverState.isConnecting = true;
            serverState.lastError = null;
            
            // Initialize WhatsApp controller (this will open browser and show QR)
            whatsappController.initialize().catch(error => {
                console.error('❌ WhatsApp initialization error:', error);
                serverState.lastError = error.message;
                serverState.isConnecting = false;
            });
            
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: true,
                message: 'WhatsApp connection initiated. Browser will open with QR code.',
                connecting: true
            }));
            
        } catch (error) {
            console.error('❌ WhatsApp connection error:', error);
            serverState.lastError = error.message;
            serverState.isConnecting = false;
            
            res.writeHead(500, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: false,
                error: error.message
            }));
        }
    }
    // Disconnect WhatsApp
    else if (req.url === '/api/whatsapp/disconnect' && req.method === 'POST') {
        try {
            await whatsappController.disconnect();
            serverState = {
                whatsappReady: false,
                qrCode: null,
                isConnecting: false,
                lastError: null,
                connectedUser: null
            };
            
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: true,
                message: 'WhatsApp disconnected'
            }));
        } catch (error) {
            res.writeHead(500, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: false,
                error: error.message
            }));
        }
    }
    // Generate and verify real numbers
    else if (req.url.startsWith('/api/generate-real-numbers') && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                if (!serverState.whatsappReady) {
                    res.writeHead(400, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({
                        success: false,
                        error: 'WhatsApp not connected. Please connect first.'
                    }));
                    return;
                }
                
                const data = JSON.parse(body);
                const { country, quantity } = data;
                
                if (!country || !quantity) {
                    res.writeHead(400, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({
                        success: false,
                        error: 'Country and quantity are required'
                    }));
                    return;
                }
                
                console.log(`📞 Generating ${quantity} HIGH-SUCCESS REAL numbers for ${country}...`);
                
                // Use HIGH-SUCCESS number generation for better results
                const generatedNumbers = numberGenerator.generateHighSuccessNumbers(country, parseInt(quantity));
                const phoneNumbers = generatedNumbers.map(n => n.number);
                
                console.log('📋 Generated numbers:', phoneNumbers);
                
                // Verify with REAL WhatsApp
                console.log('🔍 Starting REAL WhatsApp verification...');
                const verificationResults = await whatsappController.checkMultipleNumbers(phoneNumbers, 3000);
                
                // Combine generation data with verification results
                const finalResults = verificationResults.results.map((result, index) => ({
                    ...result,
                    country: generatedNumbers[index].country,
                    operator: generatedNumbers[index].operator,
                    countryName: generatedNumbers[index].countryName
                }));
                
                const response = {
                    success: true,
                    total: verificationResults.total,
                    active: verificationResults.active,
                    inactive: verificationResults.inactive,
                    successRate: verificationResults.successRate,
                    numbers: finalResults,
                    generatedAt: new Date().toISOString(),
                    verificationMethod: 'real-whatsapp-web'
                };
                
                console.log(`✅ Verification complete: ${response.active}/${response.total} active (${response.successRate})`);
                
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify(response));
                
            } catch (error) {
                console.error('❌ Generation/verification error:', error);
                res.writeHead(500, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: false,
                    error: error.message
                }));
            }
        });
    }
    // Get supported countries
    else if (req.url === '/api/countries') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({
            success: true,
            countries: numberGenerator.getSupportedCountries()
        }));
    }
    // Test WhatsApp verification with known number
    else if (req.url === '/api/test-verification' && req.method === 'POST') {
        if (!whatsappController.isReady) {
            res.writeHead(400, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: false,
                error: 'WhatsApp client not ready'
            }));
            return;
        }

        try {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const data = JSON.parse(body || '{}');
                    const testNumber = data.testNumber; // Optional test number
                    
                    console.log('🧪 Running WhatsApp verification test...');
                    
                    // Test with your own number and optionally a provided number
                    const result = await whatsappController.testWithKnownNumber(testNumber);
                    
                    res.writeHead(200, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({
                        success: true,
                        message: 'Test completed',
                        results: result
                    }));
                } catch (parseError) {
                    res.writeHead(400, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({
                        success: false,
                        error: 'Invalid JSON: ' + parseError.message
                    }));
                }
            });
        } catch (error) {
            console.error('❌ Test verification error:', error);
            res.writeHead(500, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: false,
                error: error.message
            }));
        }
    }
    else {
        res.writeHead(404, {'Content-Type': 'text/plain'});
        res.end('Not Found');
    }
});

// Generate dynamic HTML with real-time status
async function generateDynamicHTML() {
    const countries = numberGenerator.getSupportedCountries();
    const countryOptions = countries.map(country => 
        `<option value="${country.code}">${country.name} (${country.format})</option>`
    ).join('');
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>REAL WhatsApp Number Verification - Puppeteer Integration</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; background: linear-gradient(135deg, #25d366 0%, #128c7e 100%); min-height: 100vh; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; color: white; margin-bottom: 30px; }
        .logo { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 15px; }
        .logo i { font-size: 2.5rem; }
        .hero-title { font-size: 2.5rem; margin-bottom: 8px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
        .hero-subtitle { font-size: 1.2rem; opacity: 0.9; }
        
        .warning { background: #dc3545; color: white; padding: 20px; border-radius: 15px; margin: 20px 0; text-align: center; font-weight: bold; box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3); }
        
        .main-content { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
        .section-card { background: white; border-radius: 20px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .section-title { color: #333; margin-bottom: 25px; font-size: 1.5rem; display: flex; align-items: center; gap: 12px; }
        
        .connection-status { padding: 20px; border-radius: 15px; margin-bottom: 25px; text-align: center; font-weight: bold; border: 3px solid; }
        .status-disconnected { background: #ffebee; color: #c62828; border-color: #f8bbd9; }
        .status-connecting { background: #fff3e0; color: #f57c00; border-color: #ffcc80; }
        .status-connected { background: #e8f5e8; color: #2e7d32; border-color: #a5d6a7; }
        
        .form-group { margin-bottom: 25px; }
        .form-label { display: block; margin-bottom: 10px; font-weight: 600; color: #555; font-size: 1.1rem; }
        .form-input, .form-select { width: 100%; padding: 15px; border: 2px solid #ddd; border-radius: 10px; font-size: 16px; }
        .form-input:focus, .form-select:focus { outline: none; border-color: #25d366; box-shadow: 0 0 10px rgba(37, 211, 102, 0.2); }
        
        .btn { 
            background: linear-gradient(135deg, #25d366, #128c7e); color: white; border: none; 
            padding: 18px 30px; border-radius: 12px; font-size: 16px; font-weight: 600; 
            cursor: pointer; display: inline-flex; align-items: center; gap: 12px; 
            transition: all 0.3s; text-decoration: none; width: 100%; justify-content: center;
        }
        .btn:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(37, 211, 102, 0.4); }
        .btn:disabled { background: #ccc; cursor: not-allowed; transform: none; opacity: 0.6; }
        
        .btn-danger { background: linear-gradient(135deg, #dc3545, #c82333); }
        .btn-warning { background: linear-gradient(135deg, #ffc107, #e0a800); color: #000; }
        
        .info-box { background: #e3f2fd; padding: 20px; border-radius: 12px; margin: 20px 0; border-left: 5px solid #2196f3; }
        .info-box h4 { color: #1976d2; margin-bottom: 12px; }
        .info-box ul { color: #1976d2; padding-left: 25px; }
        .info-box li { margin: 8px 0; }
        
        .results-section { margin-top: 30px; }
        .result-item { 
            background: #f8f9fa; margin: 10px 0; padding: 20px; border-radius: 12px; 
            display: flex; justify-content: space-between; align-items: center; border-left: 6px solid #6c757d;
        }
        .result-item.active { border-left-color: #28a745; background: #f0fff4; }
        .result-item.inactive { border-left-color: #dc3545; background: #fff5f5; }
        
        .stats-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin: 25px 0; }
        .stat-box { text-align: center; padding: 20px; border-radius: 12px; background: #f8f9fa; }
        .stat-number { font-size: 32px; font-weight: bold; margin-bottom: 8px; }
        .stat-label { font-size: 14px; color: #666; }
        
        .progress-section { background: #f8f9fa; padding: 25px; border-radius: 15px; margin: 25px 0; }
        .progress-bar { width: 100%; height: 12px; background: #e9ecef; border-radius: 6px; overflow: hidden; }
        .progress-fill { height: 100%; background: linear-gradient(135deg, #25d366, #128c7e); transition: width 0.5s ease; }
        
        .hidden { display: none !important; }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        
        @media (max-width: 768px) { 
            .main-content { grid-template-columns: 1fr; }
            .stats-grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <i class="fab fa-whatsapp"></i>
                <h1 class="hero-title">REAL WhatsApp Verification</h1>
            </div>
            <p class="hero-subtitle">Powered by Puppeteer + Real WhatsApp Web API</p>
        </div>

        <div class="warning">
            ⚡ REAL BROWSER INTEGRATION! This uses actual WhatsApp Web (web.whatsapp.com) via Puppeteer automation.
        </div>

        <div class="main-content">
            <!-- WhatsApp Connection -->
            <div class="section-card">
                <h2 class="section-title">
                    <i class="fas fa-qrcode"></i>
                    WhatsApp Web Connection
                </h2>

                <div id="connectionStatus" class="connection-status status-disconnected">
                    ❌ WhatsApp Web Not Connected
                </div>

                <div id="connectSection">
                    <div class="info-box">
                        <h4>🔧 Real Browser Connection Process:</h4>
                        <ul>
                            <li>Puppeteer opens actual Chrome browser</li>
                            <li>Loads real web.whatsapp.com</li>
                            <li>Displays actual QR code from WhatsApp</li>
                            <li>You scan with your phone normally</li>
                            <li>Real session established</li>
                        </ul>
                    </div>
                    
                    <button class="btn" onclick="connectWhatsApp()" id="connectBtn">
                        <i class="fas fa-rocket"></i>
                        Launch Real WhatsApp Web
                    </button>
                </div>

                <div id="connectedSection" class="hidden">
                    <div style="background: #e8f5e8; padding: 25px; border-radius: 15px; text-align: center;">
                        <h4 style="color: #2e7d32; margin-bottom: 15px;">
                            <i class="fas fa-check-circle"></i> Real WhatsApp Connected!
                        </h4>
                        <p style="color: #2e7d32; margin-bottom: 10px;" id="connectedUser">
                            Connected as: Loading...
                        </p>
                        <button class="btn btn-warning" onclick="disconnectWhatsApp()">
                            <i class="fas fa-sign-out-alt"></i>
                            Disconnect WhatsApp
                        </button>
                    </div>
                </div>

                <div id="connectingSection" class="hidden">
                    <div style="background: #fff3e0; padding: 25px; border-radius: 15px; text-align: center;">
                        <h4 style="color: #f57c00; margin-bottom: 15px;">
                            <i class="fas fa-spinner fa-spin"></i> Connecting...
                        </h4>
                        <p style="color: #f57c00; margin-bottom: 15px;">
                            Browser is opening with WhatsApp Web. Scan the QR code that appears.
                        </p>
                        <button class="btn btn-danger" onclick="cancelConnection()">
                            <i class="fas fa-times"></i>
                            Cancel Connection
                        </button>
                    </div>
                </div>
            </div>

            <!-- Number Generator -->
            <div class="section-card">
                <h2 class="section-title">
                    <i class="fas fa-globe"></i>
                    Worldwide Number Generator
                </h2>

                <div class="info-box">
                    <h4>🌍 Real Global Verification:</h4>
                    <ul>
                        <li>Real telecom operator number ranges</li>
                        <li>Actual WhatsApp API verification</li>
                        <li>3-second delays to prevent detection</li>
                        <li>Supports ${countries.length} countries worldwide</li>
                    </ul>
                </div>

                <div class="form-group">
                    <label class="form-label">Select Country</label>
                    <select class="form-select" id="countrySelect">
                        ${countryOptions}
                    </select>
                </div>

                <div class="form-group">
                    <label class="form-label">Quantity (1-100)</label>
                    <input type="number" class="form-input" id="quantity" value="5" min="1" max="100">
                    <small style="color: #666; margin-top: 8px; display: block;">
                        ⏱️ Each number takes ~3 seconds to verify (prevents WhatsApp detection)
                    </small>
                </div>

                <button class="btn" onclick="generateRealNumbers()" id="generateBtn" disabled>
                    <i class="fas fa-search"></i>
                    Generate & Verify Real Numbers
                </button>

                <div id="progressSection" class="hidden">
                    <div class="progress-section">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                            <span id="progressText">Starting verification...</span>
                            <span id="progressPercent">0%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" id="progressFill" style="width: 0%;"></div>
                        </div>
                        <div style="font-size: 14px; color: #666; margin-top: 15px;">
                            <div id="progressDetails">Preparing to verify numbers...</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Results Section -->
        <div id="resultsSection" class="hidden results-section">
            <div class="section-card">
                <h2 class="section-title">
                    <i class="fas fa-chart-bar"></i>
                    Real Verification Results
                </h2>

                <div class="stats-grid">
                    <div class="stat-box" style="background: #e8f5e8;">
                        <div class="stat-number" style="color: #28a745;" id="activeCount">0</div>
                        <div class="stat-label">✅ WhatsApp Active</div>
                    </div>
                    <div class="stat-box" style="background: #fff5f5;">
                        <div class="stat-number" style="color: #dc3545;" id="inactiveCount">0</div>
                        <div class="stat-label">❌ Not on WhatsApp</div>
                    </div>
                    <div class="stat-box" style="background: #e3f2fd;">
                        <div class="stat-number" style="color: #1976d2;" id="successRate">0%</div>
                        <div class="stat-label">📊 Success Rate</div>
                    </div>
                </div>

                <div style="margin: 25px 0; text-align: center;">
                    <button class="btn" onclick="exportActiveNumbers()" style="margin: 8px; width: auto;">
                        <i class="fas fa-download"></i>
                        Export Active Numbers
                    </button>
                    <button class="btn" onclick="copyActiveNumbers()" style="margin: 8px; width: auto;">
                        <i class="fas fa-copy"></i>
                        Copy All Active
                    </button>
                    <button class="btn btn-warning" onclick="clearResults()" style="margin: 8px; width: auto;">
                        <i class="fas fa-trash"></i>
                        Clear Results
                    </button>
                </div>

                <div id="numbersList" style="max-height: 600px; overflow-y: auto;"></div>
            </div>
        </div>
    </div>

    <script>
        let isConnected = false;
        let isConnecting = false;
        let connectionCheckInterval = null;
        let isGenerating = false;
        let generationResults = [];

        // Initialize
        document.addEventListener('DOMContentLoaded', function() {
            console.log('🚀 REAL WhatsApp Number Verification loaded');
            checkConnectionStatus();
            startConnectionMonitoring();
        });

        // Start monitoring connection status
        function startConnectionMonitoring() {
            connectionCheckInterval = setInterval(checkConnectionStatus, 2000);
        }

        // Check real connection status
        async function checkConnectionStatus() {
            try {
                const response = await fetch('/api/whatsapp/status');
                const data = await response.json();
                updateConnectionUI(data);
            } catch (error) {
                console.error('Failed to check WhatsApp status:', error);
            }
        }

        // Update connection UI based on real status
        function updateConnectionUI(data) {
            const statusElement = document.getElementById('connectionStatus');
            const generateBtn = document.getElementById('generateBtn');
            const connectSection = document.getElementById('connectSection');
            const connectedSection = document.getElementById('connectedSection');
            const connectingSection = document.getElementById('connectingSection');

            if (data.connected) {
                statusElement.className = 'connection-status status-connected';
                statusElement.innerHTML = '✅ Real WhatsApp Web Connected & Ready';
                
                connectSection.classList.add('hidden');
                connectingSection.classList.add('hidden');
                connectedSection.classList.remove('hidden');
                
                if (data.connectedUser) {
                    document.getElementById('connectedUser').textContent = 'Connected as: ' + data.connectedUser;
                }
                
                generateBtn.disabled = false;
                isConnected = true;
                isConnecting = false;
                
            } else if (data.connecting) {
                statusElement.className = 'connection-status status-connecting';
                statusElement.innerHTML = '🔄 Real WhatsApp Web Connecting...';
                
                connectSection.classList.add('hidden');
                connectedSection.classList.add('hidden');
                connectingSection.classList.remove('hidden');
                
                generateBtn.disabled = true;
                isConnected = false;
                isConnecting = true;
                
            } else {
                statusElement.className = 'connection-status status-disconnected';
                statusElement.innerHTML = '❌ WhatsApp Web Not Connected';
                
                connectSection.classList.remove('hidden');
                connectingSection.classList.add('hidden');
                connectedSection.classList.add('hidden');
                
                generateBtn.disabled = true;
                isConnected = false;
                isConnecting = false;
            }
        }

        // Connect to WhatsApp Web
        async function connectWhatsApp() {
            if (isConnecting) return;
            
            const connectBtn = document.getElementById('connectBtn');
            
            connectBtn.disabled = true;
            connectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Launching Browser...';
            
            try {
                const response = await fetch('/api/whatsapp/connect', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                
                const data = await response.json();
                
                if (data.success) {
                    console.log('📱 Real WhatsApp Web browser launching...');
                    alert('🚀 Chrome browser will open with WhatsApp Web. Scan the QR code with your phone!');
                } else {
                    alert('❌ Failed to start WhatsApp Web: ' + data.error);
                }
                
            } catch (error) {
                console.error('Connection error:', error);
                alert('❌ Connection failed: ' + error.message);
            } finally {
                connectBtn.disabled = false;
                connectBtn.innerHTML = '<i class="fas fa-rocket"></i> Launch Real WhatsApp Web';
            }
        }

        // Cancel connection
        function cancelConnection() {
            disconnectWhatsApp();
        }

        // Disconnect WhatsApp
        async function disconnectWhatsApp() {
            try {
                await fetch('/api/whatsapp/disconnect', { method: 'POST' });
                console.log('🔌 WhatsApp disconnected');
            } catch (error) {
                console.error('Disconnect error:', error);
            }
        }

        // Generate real numbers with real verification
        async function generateRealNumbers() {
            if (!isConnected) {
                alert('❌ Please connect WhatsApp Web first!');
                return;
            }
            
            if (isGenerating) {
                alert('⏳ Generation already in progress!');
                return;
            }
            
            const country = document.getElementById('countrySelect').value;
            const quantity = parseInt(document.getElementById('quantity').value);
            
            if (!quantity || quantity < 1 || quantity > 100) {
                alert('Please enter a valid quantity between 1 and 100');
                return;
            }
            
            if (quantity > 20) {
                if (!confirm(\`⚠️ Generating \${quantity} numbers will take approximately \${Math.round(quantity * 3 / 60)} minutes.\\n\\nThis uses your real WhatsApp connection. Continue?\`)) {
                    return;
                }
            }
            
            isGenerating = true;
            const generateBtn = document.getElementById('generateBtn');
            const progressSection = document.getElementById('progressSection');
            
            generateBtn.disabled = true;
            generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying with Real WhatsApp...';
            progressSection.classList.remove('hidden');
            
            // Show progress
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += 1;
                if (progress <= quantity * 3) { // 3 seconds per number
                    const percent = Math.min((progress / (quantity * 3)) * 100, 95);
                    document.getElementById('progressFill').style.width = percent + '%';
                    document.getElementById('progressPercent').textContent = Math.round(percent) + '%';
                    document.getElementById('progressText').textContent = \`Verifying numbers... \${Math.ceil(progress / 3)}/\${quantity}\`;
                }
            }, 1000);
            
            try {
                const response = await fetch('/api/generate-real-numbers', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ country, quantity })
                });
                
                clearInterval(progressInterval);
                
                if (!response.ok) {
                    throw new Error('Generation request failed');
                }
                
                const result = await response.json();
                
                if (result.success) {
                    generationResults = result.numbers;
                    displayResults(result);
                    
                    // Update final progress
                    document.getElementById('progressFill').style.width = '100%';
                    document.getElementById('progressPercent').textContent = '100%';
                    document.getElementById('progressText').textContent = 'Verification Complete!';
                    
                    setTimeout(() => {
                        progressSection.classList.add('hidden');
                    }, 2000);
                    
                    alert(\`🎉 Real Verification Complete!\\n\\n✅ Active: \${result.active}\\n❌ Inactive: \${result.inactive}\\n📊 Success Rate: \${result.successRate}\`);
                } else {
                    throw new Error(result.error || 'Generation failed');
                }
                
            } catch (error) {
                clearInterval(progressInterval);
                console.error('Generation error:', error);
                alert('❌ Generation failed: ' + error.message);
                progressSection.classList.add('hidden');
            } finally {
                isGenerating = false;
                generateBtn.disabled = false;
                generateBtn.innerHTML = '<i class="fas fa-search"></i> Generate & Verify Real Numbers';
            }
        }

        // Display generation results
        function displayResults(result) {
            document.getElementById('resultsSection').classList.remove('hidden');
            
            // Update statistics
            document.getElementById('activeCount').textContent = result.active;
            document.getElementById('inactiveCount').textContent = result.inactive;
            document.getElementById('successRate').textContent = result.successRate;
            
            // Display numbers list
            const numbersList = document.getElementById('numbersList');
            let html = '';
            
            result.numbers.forEach((item, index) => {
                const statusClass = item.hasWhatsApp ? 'active' : 'inactive';
                const statusIcon = item.hasWhatsApp ? '✅' : '❌';
                const statusText = item.hasWhatsApp ? 'WhatsApp Active' : 'Not on WhatsApp';
                
                html += \`
                    <div class="result-item \${statusClass}">
                        <div>
                            <strong style="font-family: 'Courier New', monospace; font-size: 18px;">\${item.number}</strong>
                            <br>
                            <small style="color: #666;">\${item.operator} • \${item.countryName}</small>
                            <span style="margin-left: 15px; font-weight: bold;">\${statusIcon} \${statusText}</span>
                        </div>
                        <div>
                            \${item.hasWhatsApp ? \`
                                <button onclick="openWhatsApp('\${item.number}')" style="background: #25d366; color: white; border: none; padding: 10px 15px; border-radius: 8px; cursor: pointer; margin-right: 8px;">
                                    <i class="fab fa-whatsapp"></i> Open
                                </button>
                            \` : ''}
                            <button onclick="copyNumber('\${item.number}')" style="background: #007bff; color: white; border: none; padding: 10px 15px; border-radius: 8px; cursor: pointer;">
                                <i class="fas fa-copy"></i> Copy
                            </button>
                        </div>
                    </div>
                \`;
            });
            
            numbersList.innerHTML = html;
            
            // Scroll to results
            document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
        }

        // Helper functions
        function openWhatsApp(number) {
            const cleanNumber = number.replace(/[^\\d]/g, '');
            window.open(\`https://wa.me/\${cleanNumber}\`, '_blank');
        }

        function copyNumber(number) {
            navigator.clipboard.writeText(number).then(() => {
                alert('📋 Number copied to clipboard!');
            });
        }

        function copyActiveNumbers() {
            const activeNumbers = generationResults
                .filter(item => item.hasWhatsApp)
                .map(item => item.number)
                .join('\\n');
            
            if (activeNumbers) {
                navigator.clipboard.writeText(activeNumbers).then(() => {
                    alert(\`📋 Copied \${generationResults.filter(item => item.hasWhatsApp).length} active numbers to clipboard!\`);
                });
            } else {
                alert('❌ No active numbers to copy!');
            }
        }

        function exportActiveNumbers() {
            const activeNumbers = generationResults.filter(item => item.hasWhatsApp);
            
            if (activeNumbers.length === 0) {
                alert('❌ No active numbers to export!');
                return;
            }
            
            const data = {
                export_date: new Date().toISOString(),
                generator: 'Real WhatsApp Web Verification (Puppeteer)',
                total_verified: generationResults.length,
                active_count: activeNumbers.length,
                success_rate: ((activeNumbers.length / generationResults.length) * 100).toFixed(1) + '%',
                active_numbers: activeNumbers
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = \`real_whatsapp_numbers_\${new Date().toISOString().slice(0, 10)}.json\`;
            a.click();
            URL.revokeObjectURL(url);
        }

        function clearResults() {
            if (confirm('Clear all results?')) {
                document.getElementById('resultsSection').classList.add('hidden');
                generationResults = [];
            }
        }

        // Cleanup on page unload
        window.addEventListener('beforeunload', function() {
            if (connectionCheckInterval) {
                clearInterval(connectionCheckInterval);
            }
        });
    </script>
</body>
</html>`;
}

const PORT = 8080;
server.listen(PORT, () => {
    console.log('🚀 REAL WHATSAPP WEB SERVER WITH PUPPETEER RUNNING!');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('🌐 Open: http://localhost:' + PORT);
    console.log('🤖 Real Puppeteer automation of web.whatsapp.com');
    console.log('📱 Actual QR code scanning required');
    console.log('🔍 Real WhatsApp API number verification');
    console.log('🌍 Worldwide telecom operator number ranges');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('');
    console.log('👆 Click the URL above to start using the REAL WhatsApp verification!');
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} already in use! Stop other servers first.`);
        process.exit(1);
    } else {
        console.error('❌ Server error:', err);
    }
});
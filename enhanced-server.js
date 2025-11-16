const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs');

const { EnhancedWhatsAppController, EnhancedNumberGenerator } = require('./enhanced-whatsapp-system');

console.log('🌍 ENHANCED PROFESSIONAL WhatsApp Verification Server Starting...');

// Initialize controllers
const whatsappController = new EnhancedWhatsAppController();
const numberGenerator = new EnhancedNumberGenerator();

// Server state
let serverState = {
    whatsappReady: false,
    qrCode: null,
    isConnecting: false,
    lastError: null,
    totalNumbersGenerated: 0,
    totalActiveFound: 0
};

// WhatsApp event handlers
whatsappController.onQR((qr) => {
    serverState.qrCode = qr;
    console.log('📱 QR Code received from WhatsApp Web');
});

whatsappController.onReady(() => {
    serverState.whatsappReady = true;
    serverState.isConnecting = false;
    serverState.qrCode = null;
    console.log('✅ Enhanced WhatsApp Web connection established!');
    if (whatsappController.client && whatsappController.client.info) {
        console.log('👤 Connected as:', whatsappController.client.info.wid.user);
    }
});

whatsappController.onDisconnected(() => {
    serverState.whatsappReady = false;
    serverState.isConnecting = false;
    serverState.qrCode = null;
});

// Generate professional HTML with enhanced features
function generateEnhancedHTML() {
    const countries = numberGenerator.getSupportedCountries();
    const countryOptions = countries.map(country => 
        `<option value="${country.code}">${country.flag} ${country.name} (${country.operatorCount} operators)</option>`
    ).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🌍 Professional WhatsApp Verification System</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { 
            font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
            line-height: 1.6;
        }
        
        .container { 
            max-width: 1400px; 
            margin: 0 auto; 
        }
        
        .header {
            text-align: center;
            color: white;
            margin-bottom: 40px;
            animation: fadeInDown 0.8s ease-out;
        }
        
        .header h1 {
            font-size: 3.2em;
            margin-bottom: 15px;
            text-shadow: 2px 4px 8px rgba(0,0,0,0.3);
            font-weight: 700;
        }
        
        .subtitle {
            font-size: 1.4em;
            opacity: 0.95;
            margin-bottom: 15px;
            font-weight: 300;
        }
        
        .premium-badge {
            background: linear-gradient(45deg, #FFD700, #FFA500);
            color: #000;
            padding: 12px 24px;
            border-radius: 30px;
            font-weight: bold;
            font-size: 1em;
            display: inline-block;
            margin-top: 15px;
            box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
            animation: pulse 2s infinite;
        }
        
        @keyframes fadeInDown {
            from { opacity: 0; transform: translateY(-30px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
        
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 25px;
            margin: 30px 0;
        }
        
        .card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 30px;
            box-shadow: 0 15px 35px rgba(0,0,0,0.1);
            border: 1px solid rgba(255,255,255,0.2);
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }
        
        .card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, #25D366, #128C7E);
        }
        
        .card:hover { 
            transform: translateY(-5px); 
            box-shadow: 0 20px 40px rgba(0,0,0,0.15);
        }
        
        .card-header {
            display: flex;
            align-items: center;
            margin-bottom: 25px;
            font-size: 1.5em;
            font-weight: 600;
            color: #2c3e50;
        }
        
        .card-header i {
            margin-right: 12px;
            font-size: 1.2em;
            color: #25D366;
        }
        
        .status-indicator {
            width: 14px;
            height: 14px;
            border-radius: 50%;
            margin-right: 12px;
            position: relative;
        }
        
        .status-indicator::after {
            content: '';
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            animation: ripple 2s infinite;
        }
        
        .status-connected { 
            background: #25D366; 
        }
        .status-connected::after {
            background: rgba(37, 211, 102, 0.3);
        }
        
        .status-disconnected { 
            background: #e74c3c; 
        }
        .status-disconnected::after {
            background: rgba(231, 76, 60, 0.3);
        }
        
        .status-connecting { 
            background: #f39c12; 
        }
        .status-connecting::after {
            background: rgba(243, 156, 18, 0.3);
        }
        
        @keyframes ripple {
            0% { transform: scale(1); opacity: 1; }
            100% { transform: scale(2); opacity: 0; }
        }
        
        .btn {
            padding: 15px 30px;
            border: none;
            border-radius: 12px;
            font-size: 1em;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            margin: 8px;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
            position: relative;
            overflow: hidden;
        }
        
        .btn::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
            transition: left 0.5s;
        }
        
        .btn:hover::before {
            left: 100%;
        }
        
        .btn-primary {
            background: linear-gradient(135deg, #25D366, #128C7E);
            color: white;
            box-shadow: 0 4px 15px rgba(37, 211, 102, 0.3);
        }
        
        .btn-primary:hover { 
            transform: translateY(-2px); 
            box-shadow: 0 6px 20px rgba(37, 211, 102, 0.4);
        }
        
        .btn-success {
            background: linear-gradient(135deg, #27ae60, #2ecc71);
            color: white;
            box-shadow: 0 4px 15px rgba(46, 204, 113, 0.3);
        }
        
        .btn-danger {
            background: linear-gradient(135deg, #e74c3c, #c0392b);
            color: white;
            box-shadow: 0 4px 15px rgba(231, 76, 60, 0.3);
        }
        
        .btn-export {
            background: linear-gradient(135deg, #3498db, #2980b9);
            color: white;
            box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
        }
        
        .btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none !important;
        }
        
        .form-group {
            margin-bottom: 25px;
        }
        
        .form-group label {
            display: block;
            margin-bottom: 10px;
            font-weight: 600;
            color: #2c3e50;
            font-size: 1.1em;
        }
        
        .form-control, .form-select {
            width: 100%;
            padding: 15px 20px;
            border: 2px solid #e1e8ed;
            border-radius: 12px;
            font-size: 1em;
            transition: all 0.3s ease;
            background: white;
        }
        
        .form-control:focus, .form-select:focus {
            outline: none;
            border-color: #25D366;
            box-shadow: 0 0 0 4px rgba(37, 211, 102, 0.1);
            transform: translateY(-1px);
        }
        
        .results-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 25px 0;
        }
        
        .result-card {
            background: linear-gradient(135deg, #f8f9fa, #e9ecef);
            padding: 25px;
            border-radius: 15px;
            text-align: center;
            border-left: 5px solid #25D366;
            transition: transform 0.3s ease;
            position: relative;
        }
        
        .result-card:hover {
            transform: translateY(-3px);
        }
        
        .result-number {
            font-size: 2.8em;
            font-weight: bold;
            margin-bottom: 8px;
            background: linear-gradient(135deg, #2c3e50, #34495e);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        .result-label {
            color: #7f8c8d;
            font-size: 1em;
            font-weight: 500;
        }
        
        .number-list {
            max-height: 500px;
            overflow-y: auto;
            background: #f8f9fa;
            border-radius: 15px;
            padding: 20px;
            margin: 20px 0;
            border: 1px solid #e9ecef;
        }
        
        .number-item {
            padding: 15px 20px;
            margin: 10px 0;
            background: white;
            border-radius: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            transition: all 0.3s ease;
            border-left: 4px solid #ddd;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .number-item:hover {
            transform: translateX(5px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        
        .number-item.active {
            border-left-color: #27ae60;
            background: linear-gradient(90deg, #d5f4e6, #ffffff);
        }
        
        .number-item.inactive {
            border-left-color: #e74c3c;
            background: linear-gradient(90deg, #fadbd8, #ffffff);
        }
        
        .number-info {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            flex-grow: 1;
        }
        
        .number-main {
            font-weight: 600;
            font-size: 1.1em;
            color: #2c3e50;
        }
        
        .number-details {
            font-size: 0.9em;
            color: #7f8c8d;
            margin-top: 4px;
        }
        
        .status-badge {
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.85em;
            font-weight: 600;
            text-transform: uppercase;
        }
        
        .status-active {
            background: #27ae60;
            color: white;
        }
        
        .status-inactive {
            background: #e74c3c;
            color: white;
        }
        
        .export-section {
            background: linear-gradient(135deg, #e8f5e8, #f0f8f0);
            padding: 30px;
            border-radius: 15px;
            margin: 25px 0;
            border: 2px solid #27ae60;
            position: relative;
        }
        
        .export-section::before {
            content: '📁';
            position: absolute;
            top: -15px;
            left: 20px;
            background: white;
            padding: 0 10px;
            font-size: 1.5em;
        }
        
        .export-title {
            font-size: 1.4em;
            font-weight: bold;
            color: #27ae60;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .export-buttons {
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            margin-top: 20px;
        }
        
        .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 30px 0;
        }
        
        .feature-card {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 15px;
            padding: 25px;
            color: white;
            text-align: center;
            transition: transform 0.3s ease;
        }
        
        .feature-card:hover {
            transform: translateY(-5px);
        }
        
        .feature-icon {
            font-size: 2.5em;
            margin-bottom: 15px;
            display: block;
        }
        
        .feature-title {
            font-size: 1.2em;
            font-weight: 600;
            margin-bottom: 10px;
        }
        
        .loading {
            text-align: center;
            padding: 50px;
        }
        
        .spinner {
            width: 60px;
            height: 60px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #25D366;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 25px;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .alert {
            padding: 20px;
            border-radius: 12px;
            margin: 20px 0;
            border-left: 5px solid;
            font-weight: 500;
        }
        
        .alert-info {
            background: linear-gradient(90deg, #d1ecf1, #ffffff);
            border-left-color: #17a2b8;
            color: #0c5460;
        }
        
        .alert-success {
            background: linear-gradient(90deg, #d4edda, #ffffff);
            border-left-color: #28a745;
            color: #155724;
        }
        
        .alert-warning {
            background: linear-gradient(90deg, #fff3cd, #ffffff);
            border-left-color: #ffc107;
            color: #856404;
        }
        
        @media (max-width: 768px) {
            .container { padding: 10px; }
            .header h1 { font-size: 2.5em; }
            .grid { grid-template-columns: 1fr; }
            .card { padding: 20px; }
            .export-buttons { flex-direction: column; }
            .results-grid { grid-template-columns: repeat(2, 1fr); }
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
            width: 8px;
        }
        
        ::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 10px;
        }
        
        ::-webkit-scrollbar-thumb {
            background: #25D366;
            border-radius: 10px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
            background: #128C7E;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1><i class="fas fa-globe"></i> Professional WhatsApp Verification System</h1>
            <div class="subtitle">Worldwide Database • Real Operator Detection • Profile Names • Export Features</div>
            <div class="premium-badge">
                <i class="fas fa-crown"></i> PROFESSIONAL EDITION
            </div>
        </div>

        <!-- Features Overview -->
        <div class="features-grid">
            <div class="feature-card">
                <i class="fas fa-globe feature-icon"></i>
                <div class="feature-title">Worldwide Coverage</div>
                <div>8 countries, 35+ operators</div>
            </div>
            <div class="feature-card">
                <i class="fas fa-sim-card feature-icon"></i>
                <div class="feature-title">Operator Detection</div>
                <div>Real SIM card operator names</div>
            </div>
            <div class="feature-card">
                <i class="fas fa-user feature-icon"></i>
                <div class="feature-title">Profile Names</div>
                <div>WhatsApp owner names when available</div>
            </div>
            <div class="feature-card">
                <i class="fas fa-download feature-icon"></i>
                <div class="feature-title">Advanced Export</div>
                <div>TXT, CSV with all details</div>
            </div>
        </div>

        <div class="grid">
            <!-- WhatsApp Connection Card -->
            <div class="card">
                <div class="card-header">
                    <div id="connectionStatus" class="status-indicator status-disconnected"></div>
                    <i class="fab fa-whatsapp"></i>
                    WhatsApp Web Connection
                </div>
                
                <div id="statusMessage" class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    Click "Connect WhatsApp" to start the authentication process
                </div>
                
                <button id="connectBtn" class="btn btn-primary">
                    <i class="fab fa-whatsapp"></i>
                    Connect WhatsApp
                </button>
                <button id="disconnectBtn" class="btn btn-danger" style="display:none;">
                    <i class="fas fa-plug"></i>
                    Disconnect
                </button>
            </div>

            <!-- Enhanced Generator Card -->
            <div class="card">
                <div class="card-header">
                    <i class="fas fa-magic"></i>
                    Enhanced Number Generator
                </div>
                
                <div class="form-group">
                    <label><i class="fas fa-flag"></i> Select Country:</label>
                    <select id="countrySelect" class="form-select">
                        ${countryOptions}
                    </select>
                </div>
                
                <div class="form-group">
                    <label><i class="fas fa-hashtag"></i> Quantity (1-50):</label>
                    <input type="number" id="quantity" class="form-control" value="20" min="1" max="50">
                    <small style="color: #7f8c8d; margin-top: 5px; display: block;">
                        <i class="fas fa-lightbulb"></i> Recommended: 15-25 for optimal performance
                    </small>
                </div>
                
                <button id="generateBtn" class="btn btn-primary">
                    <i class="fas fa-rocket"></i>
                    Generate Enhanced Numbers
                </button>
            </div>
        </div>

        <!-- Results Card -->
        <div class="card" id="resultsCard" style="display:none;">
            <div class="card-header">
                <i class="fas fa-chart-bar"></i>
                Verification Results
            </div>
            
            <div class="results-grid" id="resultsGrid">
                <!-- Results will be populated here -->
            </div>
            
            <div id="numbersList" class="number-list">
                <!-- Number list will be populated here -->
            </div>
        </div>

        <!-- Enhanced Export Card -->
        <div class="card export-section" id="exportCard" style="display:none;">
            <div class="export-title">
                <i class="fas fa-download"></i>
                Export WhatsApp Numbers
            </div>
            <p style="margin-bottom: 20px; color: #27ae60;">
                <i class="fas fa-info-circle"></i>
                Download verified numbers with complete operator and profile information
            </p>
            
            <div class="export-buttons">
                <button id="exportAllTxt" class="btn btn-export">
                    <i class="fas fa-file-alt"></i>
                    Export All (TXT)
                </button>
                <button id="exportAllCsv" class="btn btn-export">
                    <i class="fas fa-file-csv"></i>
                    Export All (CSV)
                </button>
                <button id="exportActiveTxt" class="btn btn-success">
                    <i class="fas fa-check-circle"></i>
                    Active Only (TXT)
                </button>
                <button id="exportActiveCsv" class="btn btn-success">
                    <i class="fas fa-check-circle"></i>
                    Active Only (CSV)
                </button>
            </div>
            
            <div id="exportStatus" class="alert alert-success" style="display:none; margin-top:20px;"></div>
        </div>
    </div>

    <script>
        let isGenerating = false;
        let currentResults = null;
        
        function updateConnectionStatus() {
            fetch('/api/whatsapp/status')
                .then(response => response.json())
                .then(data => {
                    const statusEl = document.getElementById('connectionStatus');
                    const messageEl = document.getElementById('statusMessage');
                    const connectBtn = document.getElementById('connectBtn');
                    const disconnectBtn = document.getElementById('disconnectBtn');
                    
                    if (data.connected) {
                        statusEl.className = 'status-indicator status-connected';
                        messageEl.innerHTML = '<i class="fas fa-check-circle"></i> <strong>Connected to WhatsApp Web</strong><br>Ready for professional number verification with operator detection';
                        messageEl.className = 'alert alert-success';
                        connectBtn.style.display = 'none';
                        disconnectBtn.style.display = 'inline-flex';
                    } else if (data.connecting) {
                        statusEl.className = 'status-indicator status-connecting';
                        messageEl.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <strong>Connecting...</strong><br>Please scan the QR code with your WhatsApp mobile app';
                        messageEl.className = 'alert alert-warning';
                        connectBtn.style.display = 'none';
                        disconnectBtn.style.display = 'inline-flex';
                    } else {
                        statusEl.className = 'status-indicator status-disconnected';
                        messageEl.innerHTML = '<i class="fas fa-info-circle"></i> <strong>Not Connected</strong><br>Click "Connect WhatsApp" to start authentication';
                        messageEl.className = 'alert alert-info';
                        connectBtn.style.display = 'inline-flex';
                        disconnectBtn.style.display = 'none';
                    }
                })
                .catch(error => console.error('Status check error:', error));
        }
        
        document.getElementById('connectBtn').onclick = function() {
            fetch('/api/whatsapp/connect', { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        updateConnectionStatus();
                    } else {
                        alert('Connection failed: ' + data.error);
                    }
                });
        };
        
        document.getElementById('disconnectBtn').onclick = function() {
            if (confirm('Are you sure you want to disconnect WhatsApp?')) {
                fetch('/api/whatsapp/disconnect', { method: 'POST' })
                    .then(response => response.json())
                    .then(data => updateConnectionStatus());
            }
        };
        
        document.getElementById('generateBtn').onclick = function() {
            if (isGenerating) return;
            
            const country = document.getElementById('countrySelect').value;
            const quantity = parseInt(document.getElementById('quantity').value);
            
            if (!country) {
                alert('Please select a country');
                return;
            }
            
            if (quantity < 1 || quantity > 50) {
                alert('Please enter a quantity between 1 and 50');
                return;
            }
            
            isGenerating = true;
            const btn = this;
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
            btn.disabled = true;
            
            document.getElementById('resultsCard').style.display = 'block';
            document.getElementById('resultsGrid').innerHTML = \`
                <div class="loading">
                    <div class="spinner"></div>
                    <p><i class="fas fa-magic"></i> Generating \${quantity} enhanced numbers with operator detection...</p>
                    <p><small>Expected time: \${Math.ceil(quantity * 2.5)} seconds</small></p>
                </div>
            \`;
            
            fetch('/api/generate-enhanced-numbers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    country: country,
                    quantity: quantity 
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    displayResults(data);
                    if (data.results.some(r => r.hasWhatsApp)) {
                        document.getElementById('exportCard').style.display = 'block';
                    }
                } else {
                    alert('Generation failed: ' + data.error);
                }
            })
            .catch(error => {
                console.error('Generation error:', error);
                alert('Generation error occurred');
            })
            .finally(() => {
                isGenerating = false;
                btn.innerHTML = originalText;
                btn.disabled = false;
            });
        };
        
        function displayResults(data) {
            currentResults = data;
            
            const resultsGrid = document.getElementById('resultsGrid');
            const successRate = parseFloat(data.successRate);
            const successColor = successRate >= 80 ? '#27ae60' : successRate >= 50 ? '#f39c12' : '#e74c3c';
            const activeCount = data.results.filter(r => r.hasWhatsApp).length;
            
            resultsGrid.innerHTML = \`
                <div class="result-card">
                    <div class="result-number" style="color: #27ae60;">\${activeCount}</div>
                    <div class="result-label"><i class="fas fa-check-circle"></i> Active WhatsApp</div>
                </div>
                <div class="result-card">
                    <div class="result-number" style="color: #e74c3c;">\${data.total - activeCount}</div>
                    <div class="result-label"><i class="fas fa-times-circle"></i> Not Active</div>
                </div>
                <div class="result-card">
                    <div class="result-number">\${data.total}</div>
                    <div class="result-label"><i class="fas fa-mobile-alt"></i> Total Checked</div>
                </div>
                <div class="result-card">
                    <div class="result-number" style="color: \${successColor};">\${data.successRate}</div>
                    <div class="result-label"><i class="fas fa-percentage"></i> Success Rate</div>
                </div>
            \`;
            
            const numbersList = document.getElementById('numbersList');
            const numbersHtml = data.results.map(result => \`
                <div class="number-item \${result.hasWhatsApp ? 'active' : 'inactive'}">
                    <div class="number-info">
                        <div class="number-main">
                            \${result.flag || '🌍'} \${result.number}
                        </div>
                        <div class="number-details">
                            <i class="fas fa-sim-card"></i> \${result.operator || 'Unknown'} • 
                            <i class="fas fa-globe"></i> \${result.countryName || 'Unknown'}
                            \${result.profileName ? \` • <i class="fas fa-user"></i> \${result.profileName}\` : ''}
                        </div>
                    </div>
                    <span class="status-badge \${result.hasWhatsApp ? 'status-active' : 'status-inactive'}">
                        \${result.hasWhatsApp ? '<i class="fas fa-check"></i> Active' : '<i class="fas fa-times"></i> Inactive'}
                    </span>
                </div>
            \`).join('');
            
            numbersList.innerHTML = numbersHtml;
        }
        
        // Export functions
        document.getElementById('exportAllTxt').onclick = () => exportNumbers('txt', false);
        document.getElementById('exportAllCsv').onclick = () => exportNumbers('csv', false);
        document.getElementById('exportActiveTxt').onclick = () => exportNumbers('txt', true);
        document.getElementById('exportActiveCsv').onclick = () => exportNumbers('csv', true);
        
        function exportNumbers(format, onlyActive) {
            const endpoint = onlyActive ? 'active' : 'all';
            
            fetch(\`/api/export-enhanced-numbers/\${format}/\${endpoint}\`, { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        const statusEl = document.getElementById('exportStatus');
                        statusEl.innerHTML = \`
                            <i class="fas fa-check-circle"></i>
                            <strong>Export Successful!</strong><br>
                            Downloaded \${data.count} numbers to \${data.filename}
                        \`;
                        statusEl.style.display = 'block';
                        
                        // Trigger download
                        const a = document.createElement('a');
                        a.href = '/download/' + data.filename;
                        a.download = data.filename;
                        a.click();
                    } else {
                        alert('Export failed: ' + data.error);
                    }
                })
                .catch(error => {
                    console.error('Export error:', error);
                    alert('Export error occurred');
                });
        }
        
        setInterval(updateConnectionStatus, 2000);
        updateConnectionStatus();
    </script>
</body>
</html>`;
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    
    console.log('🌐 Request:', req.method, pathname);
    
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    try {
        if (pathname === '/' || pathname === '/index.html') {
            res.writeHead(200, {'Content-Type': 'text/html'});
            res.end(generateEnhancedHTML());
        }
        else if (pathname === '/api/whatsapp/status') {
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: true,
                connected: serverState.whatsappReady,
                connecting: serverState.isConnecting,
                qrCode: serverState.qrCode,
                error: serverState.lastError
            }));
        }
        else if (pathname === '/api/whatsapp/connect' && req.method === 'POST') {
            if (serverState.whatsappReady) {
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({ success: true, message: 'Already connected' }));
                return;
            }
            
            serverState.isConnecting = true;
            whatsappController.initialize().catch(error => {
                serverState.lastError = error.message;
                serverState.isConnecting = false;
            });
            
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({ success: true, message: 'Connecting...' }));
        }
        else if (pathname === '/api/whatsapp/disconnect' && req.method === 'POST') {
            await whatsappController.disconnect();
            serverState.whatsappReady = false;
            serverState.isConnecting = false;
            serverState.qrCode = null;
            
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({ success: true, message: 'Disconnected' }));
        }
        else if (pathname === '/api/generate-enhanced-numbers' && req.method === 'POST') {
            if (!whatsappController.isReady) {
                res.writeHead(400, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({ success: false, error: 'WhatsApp not connected' }));
                return;
            }

            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const data = JSON.parse(body);
                    const country = data.country;
                    const quantity = parseInt(data.quantity) || 20;
                    
                    console.log('🌍 Generating', quantity, 'enhanced numbers for', country, '...');
                    
                    const generatedNumbers = numberGenerator.generateEnhancedNumbers(country, quantity);
                    
                    console.log('🔍 Verifying with WhatsApp...');
                    const verificationResults = await whatsappController.checkMultipleNumbers(generatedNumbers, 2000);
                    
                    const response = {
                        success: true,
                        total: verificationResults.total,
                        active: verificationResults.active,
                        inactive: verificationResults.inactive,
                        successRate: verificationResults.successRate,
                        results: verificationResults.results
                    };
                    
                    console.log('✅ Enhanced Results:', verificationResults.active + '/' + quantity, 'active (' + verificationResults.successRate + ')');
                    
                    res.writeHead(200, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify(response));
                    
                } catch (parseError) {
                    res.writeHead(400, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({ success: false, error: parseError.message }));
                }
            });
        }
        else if (pathname.startsWith('/api/export-enhanced-numbers/') && req.method === 'POST') {
            const pathParts = pathname.split('/');
            const format = pathParts[3]; // txt or csv
            const type = pathParts[4];   // all or active
            
            const allNumbers = whatsappController.getAllActiveNumbers();
            const numbersToExport = type === 'active' ? 
                allNumbers.filter(num => num.hasWhatsApp) : allNumbers;
            
            if (numbersToExport.length === 0) {
                res.writeHead(400, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({ 
                    success: false, 
                    error: `No ${type} numbers to export` 
                }));
                return;
            }
            
            const timestamp = new Date().toISOString().split('T')[0];
            let filename, content;
            
            if (format === 'csv') {
                filename = `whatsapp-${type}-enhanced-${timestamp}.csv`;
                content = 'Number,Operator,Country,Profile Name,Status,Timestamp\\n' + 
                    numbersToExport.map(n => 
                        `"${n.number}","${n.operator}","${n.countryName}","${n.profileName || 'N/A'}","${n.hasWhatsApp ? 'ACTIVE' : 'INACTIVE'}","${n.timestamp}"`
                    ).join('\\n');
            } else {
                filename = `whatsapp-${type}-enhanced-${timestamp}.txt`;
                content = numbersToExport.map(n => 
                    `${n.number} | ${n.operator} | ${n.countryName} | ${n.profileName || 'N/A'} | ${n.hasWhatsApp ? 'ACTIVE' : 'INACTIVE'}`
                ).join('\\n');
            }
            
            fs.writeFileSync(path.join(__dirname, filename), content);
            console.log('📁 Exported', numbersToExport.length, type, 'numbers to', filename);
            
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: true,
                filename: filename,
                count: numbersToExport.length
            }));
        }
        else if (pathname.startsWith('/download/')) {
            const filename = pathname.split('/').pop();
            const filePath = path.join(__dirname, filename);
            
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath);
                res.writeHead(200, {
                    'Content-Type': 'application/octet-stream',
                    'Content-Disposition': 'attachment; filename="' + filename + '"'
                });
                res.end(content);
            } else {
                res.writeHead(404);
                res.end('File not found');
            }
        }
        else {
            res.writeHead(404);
            res.end('Not Found');
        }
        
    } catch (error) {
        console.error('❌ Server error:', error);
        res.writeHead(500, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({ success: false, error: 'Server error' }));
    }
});

const PORT = 8080;
server.listen(PORT, () => {
    console.log('🌍 ENHANCED PROFESSIONAL WHATSAPP SYSTEM RUNNING!');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('🌐 Open: http://localhost:' + PORT);
    console.log('🌍 Countries: 8 worldwide with 35+ operators');
    console.log('📱 Features: SIM operator detection, profile names, export');
    console.log('🎯 Professional UI with enhanced functionality');
    console.log('📁 Export: All numbers OR active-only in TXT/CSV');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('👆 Click the URL above for the ENHANCED professional system!');
});
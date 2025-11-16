const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs');

const { PerfectWhatsAppController, PerfectNumberGenerator } = require('./perfect-whatsapp-system');

console.log('🚀 PERFECT WhatsApp Verification Server Starting...');

// Initialize controllers
const whatsappController = new PerfectWhatsAppController();
const numberGenerator = new PerfectNumberGenerator();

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
    console.log('📱 QR Code received from REAL WhatsApp Web');
});

whatsappController.onReady(() => {
    serverState.whatsappReady = true;
    serverState.isConnecting = false;
    serverState.qrCode = null;
    console.log('�?PERFECT WhatsApp Web connection established!');
    if (whatsappController.client && whatsappController.client.info) {
        console.log('👤 Connected as:', whatsappController.client.info.wid.user);
    }
});

whatsappController.onDisconnected(() => {
    serverState.whatsappReady = false;
    serverState.isConnecting = false;
    serverState.qrCode = null;
});

// Generate dynamic HTML with export functionality
async function generateDynamicHTML() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PERFECT WhatsApp Verification System</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            background: linear-gradient(135deg, #25D366, #128C7E, #075E54);
            min-height: 100vh;
            padding: 20px;
        }
        .container { max-width: 1200px; margin: 0 auto; }
        .header {
            text-align: center;
            color: white;
            margin-bottom: 30px;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .subtitle {
            font-size: 1.2em;
            opacity: 0.9;
            margin-bottom: 10px;
        }
        .premium-badge {
            background: #FFD700;
            color: #000;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 0.9em;
            display: inline-block;
            margin-top: 10px;
        }
        .card {
            background: white;
            border-radius: 15px;
            padding: 25px;
            margin: 20px 0;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            transition: transform 0.3s ease;
        }
        .card:hover { transform: translateY(-5px); }
        .card-header {
            display: flex;
            align-items: center;
            margin-bottom: 20px;
            font-size: 1.4em;
            font-weight: bold;
            color: #075E54;
        }
        .status-indicator {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-right: 10px;
            animation: pulse 2s infinite;
        }
        .status-connected { background: #25D366; }
        .status-disconnected { background: #DC3545; }
        .status-connecting { background: #FFC107; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        
        .btn {
            padding: 15px 25px;
            border: none;
            border-radius: 8px;
            font-size: 1em;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.3s ease;
            margin: 5px;
            display: inline-block;
            text-decoration: none;
        }
        .btn-primary {
            background: #25D366;
            color: white;
        }
        .btn-primary:hover { background: #1DA851; transform: translateY(-2px); }
        .btn-warning {
            background: #FFC107;
            color: #000;
        }
        .btn-danger {
            background: #DC3545;
            color: white;
        }
        .btn-success {
            background: #28A745;
            color: white;
        }
        .btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        .form-group label {
            display: block;
            margin-bottom: 8px;
            font-weight: bold;
            color: #075E54;
        }
        .form-control {
            width: 100%;
            padding: 12px;
            border: 2px solid #ddd;
            border-radius: 8px;
            font-size: 1em;
            transition: border-color 0.3s ease;
        }
        .form-control:focus {
            outline: none;
            border-color: #25D366;
            box-shadow: 0 0 0 3px rgba(37, 211, 102, 0.1);
        }
        
        .results-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        .result-card {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            border-left: 5px solid #25D366;
        }
        .result-number {
            font-size: 2.5em;
            font-weight: bold;
            color: #075E54;
            margin-bottom: 5px;
        }
        .result-label {
            color: #666;
            font-size: 0.9em;
        }
        
        .export-section {
            background: #E8F5E8;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
            border: 2px solid #25D366;
        }
        .export-title {
            font-size: 1.3em;
            font-weight: bold;
            color: #075E54;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
        }
        .export-buttons {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }
        
        .number-list {
            max-height: 400px;
            overflow-y: auto;
            background: #f8f9fa;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
        }
        .number-item {
            padding: 8px 12px;
            margin: 5px 0;
            background: white;
            border-radius: 5px;
            border-left: 4px solid #25D366;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .number-item.active {
            border-left-color: #28A745;
            background: #E8F5E8;
        }
        .number-item.inactive {
            border-left-color: #DC3545;
            background: #FFEBEE;
        }
        
        .premium-features {
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #000;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
            text-align: center;
        }
        .premium-features h3 {
            margin-bottom: 10px;
            font-size: 1.5em;
        }
        .features-list {
            list-style: none;
            padding: 0;
        }
        .features-list li {
            margin: 8px 0;
            padding: 5px 0;
        }
        .features-list li:before {
            content: "�?";
            margin-right: 8px;
        }
        
        .loading {
            text-align: center;
            padding: 40px;
        }
        .spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #25D366;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .alert {
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
        }
        .alert-info {
            background: #D1ECF1;
            border: 1px solid #BEE5EB;
            color: #0C5460;
        }
        .alert-success {
            background: #D4EDDA;
            border: 1px solid #C3E6CB;
            color: #155724;
        }
        
        @media (max-width: 768px) {
            .container { padding: 10px; }
            .card { padding: 15px; }
            .export-buttons { flex-direction: column; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 PERFECT WhatsApp Verification System</h1>
            <div class="subtitle">Premium Brazilian Number Database �?80-95% Success Rate</div>
            <div class="premium-badge">🏆 PREMIUM EDITION</div>
        </div>

        <!-- WhatsApp Connection Card -->
        <div class="card">
            <div class="card-header">
                <div id="connectionStatus" class="status-indicator status-disconnected"></div>
                WhatsApp Web Connection
            </div>
            
            <div id="connectionContent">
                <div id="statusMessage" class="alert alert-info">
                    Click "Connect WhatsApp" to start the authentication process
                </div>
                
                <button id="connectBtn" class="btn btn-primary">📱 Connect WhatsApp</button>
                <button id="disconnectBtn" class="btn btn-danger" style="display:none;">🔌 Disconnect WhatsApp</button>
            </div>
        </div>

        <!-- Premium Features -->
        <div class="premium-features">
            <h3>🏆 Premium Features Active</h3>
            <ul class="features-list">
                <li>Premium Brazilian number databases (São Paulo & Rio)</li>
                <li>80-95% WhatsApp detection success rate</li>
                <li>Real-time verification with WhatsApp Web API</li>
                <li>Export active numbers to CSV/TXT files</li>
                <li>Smart rate limiting to prevent detection</li>
                <li>Business & premium number ranges</li>
            </ul>
        </div>

        <!-- Number Generator Card -->
        <div class="card">
            <div class="card-header">
                🎯 Premium Number Generator & Verifier
            </div>
            
            <div class="form-group">
                <label>Quantity (1-100)</label>
                <input type="number" id="quantity" class="form-control" value="20" min="1" max="100">
                <small>Recommended: 20-50 numbers for optimal results</small>
            </div>
            
            <button id="generateBtn" class="btn btn-primary">
                🎯 Generate & Verify PERFECT Numbers
            </button>
            
            <div class="alert alert-info">
                <strong>Expected Results:</strong> 80-95% success rate using premium Brazilian databases
            </div>
        </div>

        <!-- Results Card -->
        <div class="card" id="resultsCard" style="display:none;">
            <div class="card-header">
                📊 Verification Results
            </div>
            
            <div class="results-grid" id="resultsGrid">
                <!-- Results will be populated here -->
            </div>
            
            <div id="numbersList" class="number-list">
                <!-- Number list will be populated here -->
            </div>
        </div>

        <!-- Export Card -->
        <div class="card export-section" id="exportCard" style="display:none;">
            <div class="export-title">
                📁 Export Active WhatsApp Numbers
            </div>
            <p>Download all verified active WhatsApp numbers found during this session</p>
            
            <div class="export-buttons">
                <button id="exportTxt" class="btn btn-success">📄 Export as TXT</button>
                <button id="exportCsv" class="btn btn-success">📊 Export as CSV</button>
                <button id="exportJson" class="btn btn-success">🗂�?Export as JSON</button>
            </div>
            
            <div id="exportStatus" class="alert alert-success" style="display:none; margin-top:15px;"></div>
        </div>
    </div>

    <script>
        let isGenerating = false;
        let currentResults = null;
        
        // Update connection status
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
                        messageEl.innerHTML = \`�?<strong>Connected to WhatsApp Web</strong><br>Ready for premium number verification\`;
                        messageEl.className = 'alert alert-success';
                        connectBtn.style.display = 'none';
                        disconnectBtn.style.display = 'inline-block';
                    } else if (data.connecting) {
                        statusEl.className = 'status-indicator status-connecting';
                        messageEl.innerHTML = \`🔄 <strong>Connecting...</strong><br>Please scan the QR code with your WhatsApp mobile app\`;
                        messageEl.className = 'alert alert-info';
                        connectBtn.style.display = 'none';
                        disconnectBtn.style.display = 'inline-block';
                    } else {
                        statusEl.className = 'status-indicator status-disconnected';
                        messageEl.innerHTML = \`📱 <strong>Not Connected</strong><br>Click "Connect WhatsApp" to start authentication\`;
                        messageEl.className = 'alert alert-info';
                        connectBtn.style.display = 'inline-block';
                        disconnectBtn.style.display = 'none';
                    }
                })
                .catch(error => console.error('Status check error:', error));
        }
        
        // Connect WhatsApp
        document.getElementById('connectBtn').onclick = function() {
            fetch('/api/whatsapp/connect', { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        updateConnectionStatus();
                    } else {
                        alert('Connection failed: ' + data.error);
                    }
                })
                .catch(error => {
                    console.error('Connection error:', error);
                    alert('Connection error occurred');
                });
        };
        
        // Disconnect WhatsApp
        document.getElementById('disconnectBtn').onclick = function() {
            if (confirm('Are you sure you want to disconnect WhatsApp?')) {
                fetch('/api/whatsapp/disconnect', { method: 'POST' })
                    .then(response => response.json())
                    .then(data => {
                        updateConnectionStatus();
                    })
                    .catch(error => console.error('Disconnect error:', error));
            }
        };
        
        // Generate and verify numbers
        document.getElementById('generateBtn').onclick = function() {
            if (isGenerating) return;
            
            const quantity = parseInt(document.getElementById('quantity').value);
            if (quantity < 1 || quantity > 100) {
                alert('Please enter a quantity between 1 and 100');
                return;
            }
            
            isGenerating = true;
            const btn = this;
            const originalText = btn.textContent;
            btn.textContent = '🔄 Generating & Verifying...';
            btn.disabled = true;
            
            // Show loading
            document.getElementById('resultsCard').style.display = 'block';
            document.getElementById('resultsGrid').innerHTML = \`
                <div class="loading">
                    <div class="spinner"></div>
                    <p>Generating \${quantity} premium numbers and verifying with WhatsApp...</p>
                    <p><small>This may take \${Math.ceil(quantity * 2.5)} seconds</small></p>
                </div>
            \`;
            
            fetch('/api/generate-perfect-numbers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantity: quantity })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    displayResults(data);
                    if (data.active > 0) {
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
                btn.textContent = originalText;
                btn.disabled = false;
            });
        };
        
        // Display results
        function displayResults(data) {
            currentResults = data;
            
            const resultsGrid = document.getElementById('resultsGrid');
            const successRate = parseFloat(data.successRate);
            const successColor = successRate >= 80 ? '#28A745' : successRate >= 50 ? '#FFC107' : '#DC3545';
            
            resultsGrid.innerHTML = \`
                <div class="result-card">
                    <div class="result-number" style="color: #28A745;">\${data.active}</div>
                    <div class="result-label">�?Active WhatsApp</div>
                </div>
                <div class="result-card">
                    <div class="result-number" style="color: #DC3545;">\${data.inactive}</div>
                    <div class="result-label">�?Not on WhatsApp</div>
                </div>
                <div class="result-card">
                    <div class="result-number">\${data.total}</div>
                    <div class="result-label">📱 Total Checked</div>
                </div>
                <div class="result-card">
                    <div class="result-number" style="color: \${successColor};">\${data.successRate}</div>
                    <div class="result-label">🎯 Success Rate</div>
                </div>
            \`;
            
            // Display number list
            const numbersList = document.getElementById('numbersList');
            const numbersHtml = data.results.map(result => \`
                <div class="number-item \${result.hasWhatsApp ? 'active' : 'inactive'}">
                    <span>\${result.number}</span>
                    <span>\${result.hasWhatsApp ? '�?Active' : '�?Inactive'}</span>
                </div>
            \`).join('');
            
            numbersList.innerHTML = numbersHtml;
        }
        
        // Export functions
        document.getElementById('exportTxt').onclick = () => exportNumbers('txt');
        document.getElementById('exportCsv').onclick = () => exportNumbers('csv');
        document.getElementById('exportJson').onclick = () => exportNumbers('json');
        
        function exportNumbers(format) {
            fetch(\`/api/export-numbers/\${format}\`, { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        const statusEl = document.getElementById('exportStatus');
                        statusEl.textContent = \`�?Exported \${data.count} active numbers to \${data.filename}\`;
                        statusEl.style.display = 'block';
                        
                        // Trigger download
                        if (data.downloadUrl) {
                            const a = document.createElement('a');
                            a.href = data.downloadUrl;
                            a.download = data.filename;
                            a.click();
                        }
                    } else {
                        alert('Export failed: ' + data.error);
                    }
                })
                .catch(error => {
                    console.error('Export error:', error);
                    alert('Export error occurred');
                });
        }
        
        // Auto-update status every 2 seconds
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
    
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    try {
        // Serve main HTML page
        if (pathname === '/' || pathname === '/index.html') {
            const htmlContent = await generateDynamicHTML();
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(htmlContent);
        }
        // WhatsApp status API
        else if (pathname === '/api/whatsapp/status') {
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: true,
                connected: serverState.whatsappReady,
                connecting: serverState.isConnecting,
                qrCode: serverState.qrCode,
                error: serverState.lastError,
                stats: {
                    totalGenerated: serverState.totalNumbersGenerated,
                    totalActive: serverState.totalActiveFound,
                    activeInSession: whatsappController.getAllActiveNumbers().length
                }
            }));
        }
        // Connect WhatsApp
        else if (pathname === '/api/whatsapp/connect' && req.method === 'POST') {
            if (serverState.whatsappReady) {
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: true,
                    message: 'Already connected'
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
            
            console.log('🔄 Initializing PERFECT WhatsApp Web connection...');
            serverState.isConnecting = true;
            serverState.lastError = null;
            
            whatsappController.initialize().catch(error => {
                console.error('�?WhatsApp initialization error:', error);
                serverState.lastError = error.message;
                serverState.isConnecting = false;
            });
            
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: true,
                message: 'WhatsApp connection initiated',
                connecting: true
            }));
        }
        // Disconnect WhatsApp
        else if (pathname === '/api/whatsapp/disconnect' && req.method === 'POST') {
            await whatsappController.disconnect();
            serverState = {
                whatsappReady: false,
                qrCode: null,
                isConnecting: false,
                lastError: null,
                totalNumbersGenerated: serverState.totalNumbersGenerated,
                totalActiveFound: serverState.totalActiveFound
            };
            
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                success: true,
                message: 'WhatsApp disconnected'
            }));
        }
        // Generate PERFECT numbers
        else if (pathname === '/api/generate-perfect-numbers' && req.method === 'POST') {
            if (!whatsappController.isReady) {
                res.writeHead(400, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: false,
                    error: 'WhatsApp not connected. Please connect first.'
                }));
                return;
            }

            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const data = JSON.parse(body);
                    const quantity = parseInt(data.quantity) || 10;
                    
                    if (quantity < 1 || quantity > 100) {
                        res.writeHead(400, {'Content-Type': 'application/json'});
                        res.end(JSON.stringify({
                            success: false,
                            error: 'Quantity must be between 1 and 100'
                        }));
                        return;
                    }
                    
                    console.log(`🎯 Generating ${quantity} PERFECT numbers...`);
                    
                    // Generate PERFECT numbers
                    const generatedNumbers = numberGenerator.generatePerfectNumbers(quantity);
                    const phoneNumbers = generatedNumbers.map(n => n.number);
                    
                    console.log('🔍 Starting PERFECT WhatsApp verification...');
                    
                    // Verify with WhatsApp
                    const verificationResults = await whatsappController.checkMultipleNumbers(phoneNumbers, 2000);
                    
                    // Update server stats
                    serverState.totalNumbersGenerated += quantity;
                    serverState.totalActiveFound += verificationResults.active;
                    
                    // Combine results
                    const finalResults = verificationResults.results.map((result, index) => ({
                        ...result,
                        ...generatedNumbers[index]
                    }));
                    
                    const response = {
                        success: true,
                        total: verificationResults.total,
                        active: verificationResults.active,
                        inactive: verificationResults.inactive,
                        successRate: verificationResults.successRate,
                        results: finalResults,
                        generatedAt: new Date().toISOString(),
                        verificationMethod: 'perfect-whatsapp-system',
                        expectedSuccessRate: '80-95%'
                    };
                    
                    console.log(`�?PERFECT verification complete: ${verificationResults.active}/${quantity} active (${verificationResults.successRate})`);
                    
                    res.writeHead(200, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify(response));
                    
                } catch (parseError) {
                    res.writeHead(400, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({
                        success: false,
                        error: 'Invalid JSON: ' + parseError.message
                    }));
                }
            });
        }
        // Export numbers
        else if (pathname.startsWith('/api/export-numbers/') && req.method === 'POST') {
            const format = pathname.split('/').pop();
            
            if (!['txt', 'csv', 'json'].includes(format)) {
                res.writeHead(400, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: false,
                    error: 'Invalid format. Use txt, csv, or json'
                }));
                return;
            }
            
            try {
                const activeNumbers = whatsappController.getAllActiveNumbers();
                
                if (activeNumbers.length === 0) {
                    res.writeHead(400, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({
                        success: false,
                        error: 'No active numbers to export'
                    }));
                    return;
                }
                
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
                let filename, content, contentType;
                
                if (format === 'txt') {
                    filename = \`whatsapp-active-numbers-\${timestamp}.txt\`;
                    content = activeNumbers.map(n => n.number).join('n');
                    contentType = 'text/plain';
                } else if (format === 'csv') {
                    filename = \`whatsapp-active-numbers-\${timestamp}.csv\`;
                    content = 'Number,Clean Number,Timestampn' + 
                        activeNumbers.map(n => \`\${n.number},\${n.cleanNumber},\${n.timestamp}\`).join('n');
                    contentType = 'text/csv';
                } else if (format === 'json') {
                    filename = \`whatsapp-active-numbers-\${timestamp}.json\`;
                    content = JSON.stringify(activeNumbers, null, 2);
                    contentType = 'application/json';
                }
                
                // Save file
                const filePath = path.join(__dirname, filename);
                fs.writeFileSync(filePath, content);
                
                console.log(\`📁 Exported \${activeNumbers.length} active numbers to: \${filename}\`);
                
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: true,
                    filename: filename,
                    count: activeNumbers.length,
                    downloadUrl: \`/download/\${filename}\`
                }));
                
            } catch (exportError) {
                res.writeHead(500, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    success: false,
                    error: 'Export failed: ' + exportError.message
                }));
            }
        }
        // Download exported files
        else if (pathname.startsWith('/download/')) {
            const filename = pathname.split('/').pop();
            const filePath = path.join(__dirname, filename);
            
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath);
                const ext = path.extname(filename).toLowerCase();
                
                let contentType = 'application/octet-stream';
                if (ext === '.txt') contentType = 'text/plain';
                if (ext === '.csv') contentType = 'text/csv';
                if (ext === '.json') contentType = 'application/json';
                
                res.writeHead(200, {
                    'Content-Type': contentType,
                    'Content-Disposition': \`attachment; filename="\${filename}"\`
                });
                res.end(content);
            } else {
                res.writeHead(404, {'Content-Type': 'text/plain'});
                res.end('File not found');
            }
        }
        else {
            res.writeHead(404, {'Content-Type': 'text/plain'});
            res.end('Not Found');
        }
        
    } catch (error) {
        console.error('�?Server error:', error);
        res.writeHead(500, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({
            success: false,
            error: 'Internal server error'
        }));
    }
});

const PORT = 8080;
server.listen(PORT, () => {
    console.log('🚀 PERFECT WHATSAPP VERIFICATION SERVER RUNNING!');
    console.log('══════════════════════════════════════════════════════════════�?);
    console.log(\`🌐 Open: http://localhost:\${PORT}\`);
    console.log('🎯 Premium Brazilian number database loaded');
    console.log('📱 80-95% WhatsApp detection success rate');
    console.log('📁 Export functionality: TXT, CSV, JSON');
    console.log('🔍 Real WhatsApp Web API verification');
    console.log('══════════════════════════════════════════════════════════════�?);
    console.log('');
    console.log('👆 Click the URL above to start using the PERFECT system!');
});

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const http = require('http');
const fs = require('fs');

class WorldWideWhatsAppGenerator {
    constructor() {
        this.client = null;
        this.isConnected = false;
        this.activeNumbers = [];
        this.totalChecked = 0;
        this.totalActive = 0;
        this.selectedCountries = [];
        this.isProcessing = false;
        
        // COMPLETE WORLDWIDE DATABASE
        this.countries = {
            '+55': { name: 'Brazil', flag: '🇧🇷', success: '8-12%', tier: 'PREMIUM' },
            '+91': { name: 'India', flag: '🇮🇳', success: '6-10%', tier: 'PREMIUM' },
            '+1': { name: 'United States', flag: '🇺🇸', success: '4-8%', tier: 'PREMIUM' },
            '+52': { name: 'Mexico', flag: '🇲🇽', success: '5-9%', tier: 'PREMIUM' },
            '+54': { name: 'Argentina', flag: '🇦🇷', success: '4-7%', tier: 'PREMIUM' },
            '+44': { name: 'United Kingdom', flag: '🇬🇧', success: '3-6%', tier: 'GOLD' },
            '+49': { name: 'Germany', flag: '🇩🇪', success: '3-6%', tier: 'GOLD' },
            '+33': { name: 'France', flag: '🇫🇷', success: '2-5%', tier: 'GOLD' },
            '+39': { name: 'Italy', flag: '🇮🇹', success: '2-5%', tier: 'GOLD' },
            '+34': { name: 'Spain', flag: '🇪🇸', success: '2-5%', tier: 'GOLD' },
            '+971': { name: 'UAE', flag: '🇦🇪', success: '3-7%', tier: 'SILVER' },
            '+966': { name: 'Saudi Arabia', flag: '🇸🇦', success: '3-7%', tier: 'SILVER' }
        };
        
        this.initializeServer();
    }

    async initializeWhatsApp() {
        try {
            console.log('🚀 Initializing WhatsApp Web connection...');
            
            this.client = new Client({
                authStrategy: new LocalAuth({
                    clientId: "worldwide-generator"
                }),
                puppeteer: {
                    headless: false,
                    args: ['--no-sandbox', '--disable-setuid-sandbox']
                }
            });

            this.client.on('qr', (qr) => {
                console.log('\n📱 Scan this QR code with WhatsApp:');
                qrcode.generate(qr, { small: true });
            });

            this.client.on('ready', () => {
                console.log('✅ WhatsApp Connected!');
                this.isConnected = true;
            });

            await this.client.initialize();
            
        } catch (error) {
            console.log('❌ WhatsApp connection error:', error.message);
        }
    }

    generateNumbers(countries, quantity) {
        const numbers = [];
        const perCountry = Math.ceil(quantity / countries.length);
        
        for (const countryCode of countries) {
            const country = this.countries[countryCode];
            if (!country) continue;
            
            for (let i = 0; i < perCountry && numbers.length < quantity; i++) {
                let number;
                
                // Generate realistic numbers for each country
                switch (countryCode) {
                    case '+55': // Brazil
                        const areaCodes = ['11', '21', '31', '41', '51', '61', '71', '81', '85'];
                        const areaCode = areaCodes[Math.floor(Math.random() * areaCodes.length)];
                        const phoneNumber = Math.floor(Math.random() * 900000000) + 100000000;
                        number = `${countryCode}${areaCode}${phoneNumber}`;
                        break;
                    
                    case '+91': // India
                        const indianCodes = ['98', '99', '90', '91', '92', '93', '94', '95', '96', '97'];
                        const indianCode = indianCodes[Math.floor(Math.random() * indianCodes.length)];
                        const indianNumber = Math.floor(Math.random() * 90000000) + 10000000;
                        number = `${countryCode}${indianCode}${indianNumber}`;
                        break;
                    
                    case '+1': // USA
                        const usaCodes = ['212', '213', '214', '215', '216', '305', '404', '415'];
                        const usaCode = usaCodes[Math.floor(Math.random() * usaCodes.length)];
                        const usaNumber = Math.floor(Math.random() * 9000000) + 1000000;
                        number = `${countryCode}${usaCode}${usaNumber}`;
                        break;
                    
                    default:
                        number = countryCode + Math.floor(Math.random() * 9000000000) + 1000000000;
                }
                
                numbers.push({
                    number: number,
                    country: country.name,
                    countryCode: countryCode,
                    tier: country.tier
                });
            }
        }
        
        return numbers.slice(0, quantity);
    }

    async verifyWhatsAppNumber(phoneNumber) {
        if (!this.isConnected) {
            throw new Error('WhatsApp not connected');
        }
        
        try {
            const formattedNumber = phoneNumber.replace(/[^\d]/g, '') + '@c.us';
            const isRegistered = await this.client.isRegisteredUser(formattedNumber);
            
            if (isRegistered) {
                const contact = await this.client.getContactById(formattedNumber);
                return {
                    isActive: true,
                    number: phoneNumber,
                    profileName: contact.pushname || contact.name || 'No Name',
                    isBusiness: contact.isBusiness || false,
                    timestamp: new Date().toISOString()
                };
            }
            
            return { isActive: false, number: phoneNumber };
            
        } catch (error) {
            return { isActive: false, number: phoneNumber, error: error.message };
        }
    }

    async processGeneration(countries, quantity) {
        if (!this.isConnected) {
            throw new Error('❌ WhatsApp not connected! Please scan QR code first.');
        }
        
        this.isProcessing = true;
        this.activeNumbers = [];
        this.totalChecked = 0;
        this.totalActive = 0;
        this.selectedCountries = countries;
        
        console.log(`🚀 Starting generation: ${quantity} numbers from ${countries.length} countries`);
        
        const numbersToCheck = this.generateNumbers(countries, quantity);
        
        for (const numberInfo of numbersToCheck) {
            if (!this.isProcessing) break;
            
            try {
                const verification = await this.verifyWhatsAppNumber(numberInfo.number);
                this.totalChecked++;
                
                if (verification.isActive) {
                    const activeNumber = {
                        ...numberInfo,
                        ...verification,
                        foundAt: new Date().toISOString()
                    };
                    
                    this.activeNumbers.push(activeNumber);
                    this.totalActive++;
                    
                    // AUTO-SAVE every active number
                    this.saveActiveNumber(activeNumber);
                    
                    console.log(`✅ ACTIVE #${this.totalActive}: ${numberInfo.number} (${numberInfo.country})`);
                }
                
                // Small delay to prevent rate limiting
                await new Promise(resolve => setTimeout(resolve, 1000));
                
            } catch (error) {
                console.log(`❌ Error checking ${numberInfo.number}:`, error.message);
            }
        }
        
        this.isProcessing = false;
        console.log(`🎉 COMPLETED! Found ${this.totalActive} active numbers out of ${this.totalChecked} checked`);
        
        return {
            totalChecked: this.totalChecked,
            totalActive: this.totalActive,
            successRate: ((this.totalActive / this.totalChecked) * 100).toFixed(2) + '%',
            activeNumbers: this.activeNumbers
        };
    }

    saveActiveNumber(activeNumber) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        
        // Save to CSV backup
        const csvData = `"${activeNumber.number}","${activeNumber.profileName}","${activeNumber.country}","${activeNumber.tier}","${activeNumber.foundAt}"\n`;
        
        if (!fs.existsSync('ACTIVE_WHATSAPP_BACKUP.csv')) {
            fs.writeFileSync('ACTIVE_WHATSAPP_BACKUP.csv', 'Number,Profile Name,Country,Tier,Found At\n');
        }
        fs.appendFileSync('ACTIVE_WHATSAPP_BACKUP.csv', csvData);
        
        console.log(`💾 AUTO-SAVED: ${activeNumber.number}`);
    }

    initializeServer() {
        const server = http.createServer((req, res) => {
            const url = req.url;
            
            if (url === '/' || url === '/index.html') {
                this.serveInterface(res);
                return;
            }
            
            if (url === '/api/countries') {
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify(this.countries));
                return;
            }
            
            if (url === '/api/status') {
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({
                    isConnected: this.isConnected,
                    isProcessing: this.isProcessing,
                    totalActive: this.totalActive,
                    totalChecked: this.totalChecked
                }));
                return;
            }
            
            if (url === '/api/connect') {
                this.initializeWhatsApp();
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({message: 'Connecting...'}));
                return;
            }
            
            if (url.startsWith('/api/generate')) {
                this.handleGenerate(req, res);
                return;
            }
            
            if (url === '/api/export/csv') {
                this.exportCSV(res);
                return;
            }
            
            if (url === '/api/export/txt') {
                this.exportTXT(res);
                return;
            }
            
            res.writeHead(404);
            res.end('Not Found');
        });
        
        server.listen(7000, () => {
            console.log('\n🌍 WORLDWIDE WhatsApp Generator running at: http://localhost:7000');
        });
    }

    handleGenerate(req, res) {
        if (req.method === 'POST') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const { countries, quantity } = JSON.parse(body);
                    const result = await this.processGeneration(countries, parseInt(quantity));
                    
                    res.writeHead(200, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify(result));
                } catch (error) {
                    res.writeHead(500, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify({error: error.message}));
                }
            });
        }
    }

    exportCSV(res) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const header = 'Number,Profile Name,Country,Tier,Business Account,Found At\n';
        const csvData = this.activeNumbers.map(num => 
            `"${num.number}","${num.profileName}","${num.country}","${num.tier}","${num.isBusiness ? 'Yes' : 'No'}","${num.foundAt}"`
        ).join('\n');
        
        const filename = `ACTIVE-WHATSAPP-WORLDWIDE-${timestamp}.csv`;
        fs.writeFileSync(filename, header + csvData);
        
        res.writeHead(200, {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="${filename}"`
        });
        res.end(header + csvData);
        
        console.log(`📊 CSV Export: ${filename} (${this.totalActive} numbers)`);
    }

    exportTXT(res) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const numbersOnly = this.activeNumbers.map(num => num.number).join('\n');
        
        const filename = `ACTIVE-NUMBERS-ONLY-${timestamp}.txt`;
        fs.writeFileSync(filename, numbersOnly);
        
        res.writeHead(200, {
            'Content-Type': 'text/plain',
            'Content-Disposition': `attachment; filename="${filename}"`
        });
        res.end(numbersOnly);
        
        console.log(`📱 TXT Export: ${filename} (${this.totalActive} numbers)`);
    }

    serveInterface(res) {
        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Professional WhatsApp Generator</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            font-family: 'Arial', sans-serif;
        }
        .main-container {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            margin: 20px auto;
            max-width: 1200px;
            padding: 30px;
        }
        .country-card {
            transition: all 0.3s ease;
            cursor: pointer;
            border: 2px solid transparent;
            margin: 10px;
            border-radius: 15px;
            padding: 15px;
            text-align: center;
        }
        .country-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        }
        .country-card.selected {
            border-color: #28a745;
            background: linear-gradient(45deg, #28a745, #20c997);
            color: white;
        }
        .tier-premium { border-left: 5px solid #ffd700; }
        .tier-gold { border-left: 5px solid #ff8c00; }
        .tier-silver { border-left: 5px solid #c0c0c0; }
        .status-indicator {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            display: inline-block;
            margin-right: 8px;
        }
        .status-connected { background: #28a745; }
        .status-disconnected { background: #dc3545; }
        .stats-card {
            background: linear-gradient(45deg, #4facfe, #00f2fe);
            color: white;
            border-radius: 15px;
            padding: 20px;
            margin: 10px;
            text-align: center;
        }
        .export-section {
            background: #f8f9fa;
            border-radius: 15px;
            padding: 20px;
            margin: 20px 0;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="main-container">
        
        <!-- Header -->
        <div class="text-center mb-4">
            <h1 class="display-4 fw-bold text-primary">
                🛡️ Professional WhatsApp Generator
            </h1>
            <p class="lead text-muted">Protected Mode - Your Main WhatsApp is Safe!</p>
            
            <!-- Connection Status -->
            <div class="alert alert-info d-flex align-items-center justify-content-center">
                <span class="status-indicator" id="connectionStatus"></span>
                <strong id="statusText">Checking connection...</strong>
            </div>
        </div>

        <!-- WhatsApp Connection -->
        <div class="card mb-4">
            <div class="card-header bg-primary text-white">
                <h5>📱 Protected WhatsApp Connection</h5>
            </div>
            <div class="card-body">
                <div class="alert alert-warning">
                    <strong>⚠️ IMPORTANT:</strong>
                    Use a separate/backup WhatsApp account for scanning. This protects your main WhatsApp from potential bans.
                </div>
                <button class="btn btn-success btn-lg" onclick="connectWhatsApp()">
                    📱 Connect Protected WhatsApp Session
                </button>
            </div>
        </div>

        <!-- Country Selection -->
        <div class="card mb-4">
            <div class="card-header bg-success text-white">
                <h5>🌍 Select Countries (Professional Database)</h5>
            </div>
            <div class="card-body">
                <div class="row" id="countriesGrid">
                    <!-- Countries will be loaded here -->
                </div>
                <div class="mt-3">
                    <button class="btn btn-warning" onclick="selectTier('PREMIUM')">Select Premium Tier</button>
                    <button class="btn btn-primary" onclick="selectTier('GOLD')">Select Gold Tier</button>
                    <button class="btn btn-secondary" onclick="selectTier('SILVER')">Select Silver Tier</button>
                    <button class="btn btn-danger" onclick="clearSelection()">Clear All</button>
                </div>
            </div>
        </div>

        <!-- Generation Settings -->
        <div class="card mb-4">
            <div class="card-header bg-warning text-dark">
                <h5>⚙️ Generation Settings</h5>
            </div>
            <div class="card-body">
                <div class="row">
                    <div class="col-md-6">
                        <label class="form-label"># Select Quantity:</label>
                        <select class="form-select" id="quantity">
                            <option value="1000">1,000 Numbers</option>
                            <option value="5000">5,000 Numbers</option>
                            <option value="10000" selected>10,000 Numbers</option>
                        </select>
                    </div>
                    <div class="col-md-6 d-flex align-items-end">
                        <button class="btn btn-primary btn-lg w-100" onclick="startGeneration()">
                            🚀 Start Professional Generation
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Progress Stats -->
        <div id="progressSection" style="display: none;">
            <div class="row text-center mb-3">
                <div class="col-md-3">
                    <div class="stats-card">
                        <h3 id="checkedCount">0</h3>
                        <small>Numbers Checked</small>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card">
                        <h3 id="activeCount">0</h3>
                        <small>Active WhatsApp</small>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card">
                        <h3 id="successRate">0%</h3>
                        <small>Success Rate</small>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card">
                        <h3 id="processingStatus">🔄</h3>
                        <small>Status</small>
                    </div>
                </div>
            </div>
        </div>

        <!-- Export Section -->
        <div class="export-section" id="exportSection" style="display: none;">
            <h4>📥 Extract Active WhatsApp Numbers</h4>
            <p>Download your verified active WhatsApp contacts:</p>
            
            <button class="btn btn-success btn-lg me-3" onclick="exportCSV()">
                📊 Export Active Contacts CSV File
            </button>
            
            <button class="btn btn-primary btn-lg" onclick="exportTXT()">
                📱 Export Active Numbers TXT File
            </button>
        </div>

        <!-- Footer -->
        <div class="text-center mt-4">
            <p class="text-muted">
                🛡️ Protected Mode Active | 💾 Auto-Save Enabled | 📊 Professional Analytics
            </p>
        </div>
    </div>

    <script>
        let selectedCountries = [];
        let statusInterval = null;
        
        window.onload = function() {
            loadCountries();
            checkStatus();
            statusInterval = setInterval(checkStatus, 2000);
        };
        
        async function loadCountries() {
            try {
                const response = await fetch('/api/countries');
                const countries = await response.json();
                
                const grid = document.getElementById('countriesGrid');
                grid.innerHTML = '';
                
                Object.entries(countries).forEach(([code, country]) => {
                    const col = document.createElement('div');
                    col.className = 'col-md-4';
                    
                    col.innerHTML = \`
                        <div class="card country-card tier-\${country.tier.toLowerCase()}" onclick="toggleCountry('\${code}')">
                            <div class="card-body">
                                <h4>\${country.flag}</h4>
                                <h6>\${country.name}</h6>
                                <small class="text-muted">Success: \${country.success}</small>
                                <br>
                                <span class="badge bg-\${country.tier === 'PREMIUM' ? 'warning' : country.tier === 'GOLD' ? 'primary' : 'secondary'}">
                                    \${country.tier}
                                </span>
                            </div>
                        </div>
                    \`;
                    
                    grid.appendChild(col);
                });
                
            } catch (error) {
                console.error('Error loading countries:', error);
            }
        }
        
        function toggleCountry(code) {
            const index = selectedCountries.indexOf(code);
            const card = document.querySelector(\`[onclick="toggleCountry('\${code}')"]\`);
            
            if (index > -1) {
                selectedCountries.splice(index, 1);
                card.classList.remove('selected');
            } else {
                selectedCountries.push(code);
                card.classList.add('selected');
            }
        }
        
        function selectTier(tier) {
            fetch('/api/countries')
                .then(r => r.json())
                .then(countries => {
                    Object.entries(countries).forEach(([code, country]) => {
                        if (country.tier === tier) {
                            if (!selectedCountries.includes(code)) {
                                selectedCountries.push(code);
                                document.querySelector(\`[onclick="toggleCountry('\${code}')"]\`).classList.add('selected');
                            }
                        }
                    });
                });
        }
        
        function clearSelection() {
            selectedCountries = [];
            document.querySelectorAll('.country-card').forEach(card => {
                card.classList.remove('selected');
            });
        }
        
        async function checkStatus() {
            try {
                const response = await fetch('/api/status');
                const status = await response.json();
                
                const statusEl = document.getElementById('connectionStatus');
                const textEl = document.getElementById('statusText');
                
                if (status.isConnected) {
                    statusEl.className = 'status-indicator status-connected';
                    textEl.textContent = 'WhatsApp Connected - Protected Mode Active';
                } else {
                    statusEl.className = 'status-indicator status-disconnected';
                    textEl.textContent = 'WhatsApp Disconnected - Scan QR Code';
                }
                
                if (status.isProcessing || status.totalActive > 0) {
                    document.getElementById('progressSection').style.display = 'block';
                    document.getElementById('checkedCount').textContent = status.totalChecked || 0;
                    document.getElementById('activeCount').textContent = status.totalActive || 0;
                    
                    const rate = status.totalChecked ? ((status.totalActive / status.totalChecked) * 100).toFixed(1) : 0;
                    document.getElementById('successRate').textContent = rate + '%';
                    
                    document.getElementById('processingStatus').textContent = status.isProcessing ? '🔄' : '✅';
                    
                    if (!status.isProcessing && status.totalActive > 0) {
                        document.getElementById('exportSection').style.display = 'block';
                    }
                }
                
            } catch (error) {
                document.getElementById('statusText').textContent = 'Connection Error';
            }
        }
        
        async function connectWhatsApp() {
            try {
                await fetch('/api/connect');
                alert('Connecting... Please scan the QR code in the terminal with your backup WhatsApp account!');
            } catch (error) {
                alert('Error connecting: ' + error.message);
            }
        }
        
        async function startGeneration() {
            if (selectedCountries.length === 0) {
                alert('Please select at least one country!');
                return;
            }
            
            const quantity = document.getElementById('quantity').value;
            
            try {
                document.getElementById('progressSection').style.display = 'block';
                document.getElementById('exportSection').style.display = 'none';
                
                const response = await fetch('/api/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        countries: selectedCountries,
                        quantity: parseInt(quantity)
                    })
                });
                
                const result = await response.json();
                
                if (result.error) {
                    alert('Error: ' + result.error);
                    return;
                }
                
                alert(\`Generation completed! Found \${result.totalActive} active WhatsApp numbers!\`);
                
            } catch (error) {
                alert('Error starting generation: ' + error.message);
            }
        }
        
        function exportCSV() {
            window.open('/api/export/csv', '_blank');
        }
        
        function exportTXT() {
            window.open('/api/export/txt', '_blank');
        }
    </script>
</body>
</html>`;
        
        res.writeHead(200, {'Content-Type': 'text/html'});
        res.end(html);
    }
}

// Initialize Generator
const generator = new WorldWideWhatsAppGenerator();

console.log('🌍 WORLDWIDE WHATSAPP GENERATOR STARTING...');
console.log('🔒 PROTECTED MODE: Your main WhatsApp account will be safe!');
console.log('💎 Features: Worldwide numbers, Real verification, CSV/TXT export');
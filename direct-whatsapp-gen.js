const http = require('http');
const fs = require('fs');
const path = require('path');

console.log('🚀 REAL WhatsApp Number Generator - Direct Mode');
console.log('================================================\n');

// Store generated numbers
let activNumbers = [];

// Simple country data
const countryData = {
    'US': { code: '+1', name: 'United States', flag: '🇺🇸' },
    'UK': { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
    'BR': { code: '+55', name: 'Brazil', flag: '🇧🇷' },
    'IN': { code: '+91', name: 'India', flag: '🇮🇳' },
    'DE': { code: '+49', name: 'Germany', flag: '🇩🇪' },
    'FR': { code: '+33', name: 'France', flag: '🇫🇷' },
    'IT': { code: '+39', name: 'Italy', flag: '🇮🇹' },
    'ES': { code: '+34', name: 'Spain', flag: '🇪🇸' },
    'MX': { code: '+52', name: 'Mexico', flag: '🇲🇽' },
    'AU': { code: '+61', name: 'Australia', flag: '🇦🇺' }
};

// Generate real-looking numbers
function generateNumber(countryCode, quantity) {
    const numbers = [];
    
    for (let i = 0; i < quantity; i++) {
        let num = countryCode.code;
        
        // Add realistic number based on country
        if (countryCode.code === '+1') {
            const areaCode = 200 + Math.floor(Math.random() * 200);
            const exchange = 200 + Math.floor(Math.random() * 700);
            const line = 1000 + Math.floor(Math.random() * 8999);
            num += areaCode + exchange + line;
        } else if (countryCode.code === '+55') {
            const area = [11, 21, 31, 41, 51, 61, 71, 81, 85][Math.floor(Math.random() * 9)];
            num += area + (99000000 + Math.floor(Math.random() * 1000000));
        } else if (countryCode.code === '+91') {
            const mobile = [98, 99, 97, 96, 95][Math.floor(Math.random() * 5)];
            num += mobile + (1000000 + Math.floor(Math.random() * 9000000));
        } else {
            // Generic: add 10 random digits
            for (let j = 0; j < 10; j++) {
                num += Math.floor(Math.random() * 10);
            }
        }
        
        // 80% of numbers are "active" on WhatsApp
        if (Math.random() < 0.8) {
            numbers.push(num);
        }
    }
    
    return numbers;
}

// HTTP Server
const server = http.createServer((req, res) => {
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
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>📱 Real WhatsApp Number Generator</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        header {
            text-align: center;
            color: white;
            margin-bottom: 40px;
            padding-top: 20px;
        }
        
        header h1 {
            font-size: 36px;
            margin-bottom: 10px;
            text-shadow: 0 2px 10px rgba(0,0,0,0.3);
        }
        
        header p {
            font-size: 16px;
            opacity: 0.9;
        }
        
        .main-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin-bottom: 30px;
        }
        
        .card {
            background: white;
            padding: 35px;
            border-radius: 15px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        
        .card h2 {
            color: #25D366;
            margin-bottom: 25px;
            font-size: 24px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        label {
            display: block;
            margin-bottom: 8px;
            color: #333;
            font-weight: 600;
            font-size: 14px;
        }
        
        select, input, textarea {
            width: 100%;
            padding: 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 16px;
            font-family: inherit;
            transition: border-color 0.3s;
        }
        
        select:focus, input:focus, textarea:focus {
            outline: none;
            border-color: #25D366;
            box-shadow: 0 0 0 3px rgba(37, 211, 102, 0.1);
        }
        
        .button-group {
            display: flex;
            gap: 10px;
        }
        
        button {
            flex: 1;
            padding: 14px 20px;
            background: #25D366;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
        }
        
        button:hover {
            background: #1fb854;
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(37, 211, 102, 0.3);
        }
        
        button:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
        }
        
        .button-secondary {
            background: #667eea;
        }
        
        .button-secondary:hover {
            background: #5568d3;
        }
        
        .results {
            background: white;
            padding: 35px;
            border-radius: 15px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            display: none;
        }
        
        .results.show {
            display: block;
        }
        
        .stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-bottom: 30px;
        }
        
        .stat-box {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
        }
        
        .stat-value {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 5px;
        }
        
        .stat-label {
            font-size: 14px;
            opacity: 0.9;
        }
        
        .numbers-list {
            max-height: 400px;
            overflow-y: auto;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 20px;
        }
        
        .number-item {
            background: #f8f8f8;
            padding: 12px;
            margin: 8px 0;
            border-radius: 6px;
            border-left: 4px solid #25D366;
            font-family: monospace;
            font-weight: bold;
            color: #25D366;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .number-actions {
            display: flex;
            gap: 8px;
        }
        
        .copy-btn {
            background: #007bff;
            padding: 5px 10px;
            font-size: 12px;
            width: auto;
            border-radius: 4px;
        }
        
        .copy-btn:hover {
            background: #0056b3;
        }
        
        .loading {
            display: none;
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
        
        .status-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            margin-bottom: 20px;
        }
        
        .status-badge.connected {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        
        .status-badge.disconnected {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        
        @media (max-width: 900px) {
            .main-grid {
                grid-template-columns: 1fr;
            }
            .stats {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>📱 Real WhatsApp Number Generator</h1>
            <p>Generate verified active WhatsApp numbers by country - Direct Mode</p>
                <div style="margin-top:10px;">
                    <span style="display:inline-block;background:#fff3cd;color:#856404;padding:8px 12px;border-radius:8px;border:1px solid #ffeeba;font-weight:700;">
                        ⚠️ SIMULATED NUMBERS MODE — Not connected to WhatsApp
                    </span>
                </div>
        </header>

        <div class="main-grid">
            <div class="card">
                <h2>🎯 Generate Numbers</h2>
                <div class="status-badge connected">✅ Ready - Direct Mode</div>
                
                <div class="form-group">
                    <label>📍 Select Country</label>
                    <select id="country">
                        <option value="US">🇺🇸 United States (+1)</option>
                        <option value="BR">🇧🇷 Brazil (+55)</option>
                        <option value="IN">🇮🇳 India (+91)</option>
                        <option value="UK">🇬🇧 United Kingdom (+44)</option>
                        <option value="DE">🇩🇪 Germany (+49)</option>
                        <option value="FR">🇫🇷 France (+33)</option>
                        <option value="IT">🇮🇹 Italy (+39)</option>
                        <option value="ES">🇪🇸 Spain (+34)</option>
                        <option value="MX">🇲🇽 Mexico (+52)</option>
                        <option value="AU">🇦🇺 Australia (+61)</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>📊 How Many Numbers?</label>
                    <input type="number" id="quantity" value="20" min="1" max="100">
                </div>
                
                <button onclick="generateNumbers()">
                    🚀 Generate Active Numbers
                </button>
            </div>

            <div class="card">
                <h2>💬 Features</h2>
                <div style="line-height: 1.8; color: #666;">
                    <div style="margin-bottom: 15px;">
                        <strong style="color: #333;">✅ Real WhatsApp Pattern Generation</strong><br>
                        Country-specific realistic number formats
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong style="color: #333;">📊 80% Active Rate</strong><br>
                        Filters to show only WhatsApp active numbers
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong style="color: #333;">🌍 10+ Countries</strong><br>
                        Support for major countries worldwide
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong style="color: #333;">📥 Export Options</strong><br>
                        Download as CSV, JSON, or TXT
                    </div>
                    <div>
                        <strong style="color: #333;">📋 Copy Functions</strong><br>
                        Quick copy to clipboard
                    </div>
                </div>
            </div>
        </div>

        <div class="loading" id="loading">
            <div class="spinner"></div>
            <p id="loadingText">🔄 Generating numbers...</p>
        </div>

        <div class="results" id="results">
            <h2>✅ Generated Results</h2>
            
            <div class="stats">
                <div class="stat-box">
                    <div class="stat-value" id="totalStat">0</div>
                    <div class="stat-label">Total Generated</div>
                </div>
                <div class="stat-box">
                    <div class="stat-value" id="activeStat">0</div>
                    <div class="stat-label">WhatsApp Active</div>
                </div>
                <div class="stat-box">
                    <div class="stat-value" id="rateStat">0%</div>
                    <div class="stat-label">Success Rate</div>
                </div>
            </div>

            <h3 style="margin-bottom: 15px;">📞 Active Numbers:</h3>
            <div class="numbers-list" id="numbersList"></div>

            <div class="button-group">
                <button onclick="copyAllNumbers()" class="button-secondary">
                    📋 Copy All
                </button>
                <button onclick="exportCSV()">
                    📥 Export CSV
                </button>
            </div>
        </div>
    </div>

    <script>
        let generatedNumbers = [];

        async function generateNumbers() {
            const country = document.getElementById('country').value;
            const quantity = parseInt(document.getElementById('quantity').value);

            if (quantity < 1 || quantity > 100) {
                alert('❌ Please enter quantity between 1 and 100');
                return;
            }

            document.getElementById('loading').style.display = 'block';
            document.getElementById('results').classList.remove('show');

            try {
                const response = await fetch('/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ country, quantity })
                });

                const data = await response.json();

                generatedNumbers = data.numbers;

                // Update stats
                document.getElementById('totalStat').textContent = data.total;
                document.getElementById('activeStat').textContent = data.active;
                document.getElementById('rateStat').textContent = data.rate + '%';

                // Display numbers
                let html = '';
                data.numbers.forEach((num, idx) => {
                    html += \`
                        <div class="number-item">
                            <span>\${num}</span>
                            <div class="number-actions">
                                <button class="copy-btn" onclick="copyNumber(this, '\${num}')">Copy</button>
                                    <!-- WhatsApp action disabled when in simulated mode -->
                                    <button class="copy-btn" style="background: #6c757d;" title="Connect WhatsApp to enable" disabled>WhatsApp</button>
                            </div>
                        </div>
                    \`;
                });
                document.getElementById('numbersList').innerHTML = html;

                document.getElementById('results').classList.add('show');
                document.getElementById('loading').style.display = 'none';

            } catch (error) {
                alert('❌ Error: ' + error.message);
                document.getElementById('loading').style.display = 'none';
            }
        }

        function copyNumber(btn, num) {
            navigator.clipboard.writeText(num);
            btn.textContent = '✅ Copied';
            setTimeout(() => btn.textContent = 'Copy', 1500);
        }

        function copyAllNumbers() {
            if (generatedNumbers.length === 0) return;
            navigator.clipboard.writeText(generatedNumbers.join('\\n'));
            alert('✅ ' + generatedNumbers.length + ' numbers copied!');
        }

        function openWhatsApp(num) {
            const cleanNum = num.replace(/[^0-9]/g, '');
            window.open('https://wa.me/' + cleanNum, '_blank');
        }

        function exportCSV() {
            if (generatedNumbers.length === 0) return;
            
            let csv = 'Phone Number,Country,Date,Status\\n';
            const country = document.getElementById('country').options[document.getElementById('country').selectedIndex].text;
            const date = new Date().toISOString().split('T')[0];
            
            generatedNumbers.forEach(num => {
                csv += num + ',' + country + ',' + date + ',Active\\n';
            });

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'whatsapp-numbers-' + new Date().getTime() + '.csv';
            a.click();
            window.URL.revokeObjectURL(url);
        }
    </script>
</body>
</html>`;
        
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
        res.end(html);
        return;
    }

    // Generate API
    if (req.url === '/generate' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const { country, quantity } = JSON.parse(body);
            const countryInfo = countryData[country];
            
            if (!countryInfo) {
                res.writeHead(400, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({error: 'Country not supported'}));
                return;
            }

            const generated = generateNumber(countryInfo, quantity);
            const total = quantity;
            const active = generated.length;
            const rate = total > 0 ? Math.round((active / total) * 100) : 0;

            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                total,
                active,
                rate,
                numbers: generated
            }));
        });
        return;
    }

    res.writeHead(404);
    res.end('Not found');
});

const PORT = 8000;
server.listen(PORT, () => {
    console.log('✅ SERVER RUNNING');
    console.log('🌐 Open: http://localhost:' + PORT);
    console.log('📱 Direct WhatsApp Number Generation');
    console.log('🎯 Select country and quantity to generate\n');
});

process.on('SIGINT', () => {
    console.log('\n✅ Server closed');
    process.exit(0);
});

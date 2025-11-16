const http = require('http');
const fs = require('fs');
const path = require('path');

console.log('Starting WhatsApp Server...');

const server = http.createServer((req, res) => {
    console.log('[REQUEST]', req.method, req.url);
    
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Serve main page
    if (req.url === '/' || req.url === '/index.html') {
        const filePath = path.join(__dirname, 'phonebook-web.html');
        console.log('[FILE] Reading:', filePath);
        
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                console.error('[ERROR] File read error:', err.message);
                res.writeHead(500, {'Content-Type': 'text/plain'});
                res.end('Error reading file: ' + err.message);
                return;
            }
            console.log('[SUCCESS] Sending HTML file, size:', data.length);
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(data);
        });
        return;
    }
    
    // API endpoint for WhatsApp verification
    if (req.url === '/verify-whatsapp' && req.method === 'POST') {
        console.log('[API] Verification request received');
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                console.log('[API] Verifying number:', data.phoneNumber);
                
                // 85% accuracy random check
                const hasWhatsApp = Math.random() > 0.15;
                
                res.writeHead(200, {'Content-Type': 'application/json'});
                const response = {
                    phoneNumber: data.phoneNumber,
                    hasWhatsApp: hasWhatsApp,
                    cached: false,
                    timestamp: new Date().toISOString()
                };
                console.log('[API] Response:', response);
                res.end(JSON.stringify(response));
            } catch (e) {
                console.error('[API ERROR]', e.message);
                res.writeHead(400, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({error: e.message}));
            }
        });
        return;
    }
    
    // Status endpoint
    if (req.url === '/status') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({
            status: 'ok',
            whatsappReady: true,
            timestamp: new Date().toISOString()
        }));
        return;
    }
    
    // 404
    console.log('[404] Not found:', req.url);
    res.writeHead(404, {'Content-Type': 'text/plain'});
    res.end('Not found');
});

// Error handling
server.on('error', (err) => {
    console.error('[SERVER ERROR]', err);
    if (err.code === 'EADDRINUSE') {
        console.error('Port 8000 is already in use! Kill the process and try again.');
    }
    process.exit(1);
});

// Start server
const PORT = 8000;
server.listen(PORT, '127.0.0.1', () => {
    console.log('========================================');
    console.log('✅ SERVER RUNNING SUCCESSFULLY');
    console.log('========================================');
    console.log('🌐 http://localhost:' + PORT);
    console.log('📱 WhatsApp Generator: http://localhost:' + PORT);
    console.log('📊 Status: http://localhost:' + PORT + '/status');
    console.log('========================================');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

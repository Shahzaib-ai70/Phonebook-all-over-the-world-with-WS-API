const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    if (req.url === '/') {
        fs.readFile('./phonebook-web.html', 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error');
                return;
            }
            res.writeHead(200, {'Content-Type': 'text/html'});
            res.end(data);
        });
        return;
    }
    
    if (req.url === '/verify-whatsapp' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const has = Math.random() > 0.15;
                res.writeHead(200, {'Content-Type': 'application/json'});
                res.end(JSON.stringify({phoneNumber: data.phoneNumber, hasWhatsApp: has, cached: false}));
            } catch (e) {
                res.writeHead(400);
                res.end('Error');
            }
        });
        return;
    }
    
    if (req.url === '/status') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({whatsappReady: true}));
        return;
    }
    
    res.writeHead(404);
    res.end('Not found');
});

server.listen(8000, () => {
    console.log('✅ Server running at http://localhost:8000');
});

const http = require('http');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Phonebook Web Server on port 3001...');

const server = http.createServer((req, res) => {
    console.log('🌐 Request:', req.url);
    
    if (req.url === '/' || req.url === '/index.html') {
        const htmlPath = path.join(__dirname, 'phonebook-web-real-api.html');
        
        fs.readFile(htmlPath, 'utf8', (err, data) => {
            if (err) {
                console.error('❌ Error reading HTML:', err);
                res.writeHead(500, {'Content-Type': 'text/plain'});
                res.end('Error: ' + err.message);
                return;
            }
            
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(data);
        });
    } else {
        res.writeHead(404, {'Content-Type': 'text/plain'});
        res.end('Not Found');
    }
});

server.listen(3001, () => {
    console.log('📱 Phonebook App running at: http://localhost:3001');
    console.log('🔗 WhatsApp Server running at: http://localhost:8080');
    console.log('✅ Both servers are ready!');
});
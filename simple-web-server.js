const http = require('http');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Phonebook Web Server...');

const server = http.createServer((req, res) => {
    console.log('🌐 Browser request:', req.url);
    
    if (req.url === '/' || req.url === '/index.html') {
        // Read the HTML file from the same directory
        const htmlPath = path.join(__dirname, 'phonebook-web-real-api.html');
        
        fs.readFile(htmlPath, 'utf8', (err, data) => {
            if (err) {
                console.error('❌ Error reading HTML file:', err);
                res.writeHead(500, {'Content-Type': 'text/plain'});
                res.end('Error loading the app: ' + err.message);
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

const PORT = 8080;
server.listen(PORT, () => {
    console.log('🚀 PHONEBOOK WEB APP RUNNING!');
    console.log('═══════════════════════════════════════');
    console.log('🌐 Open in browser: http://localhost:' + PORT);
    console.log('📱 WhatsApp-only number generation ready!');
    console.log('═══════════════════════════════════════');
});

server.on('error', (err) => {
    console.error('❌ Server error:', err);
});
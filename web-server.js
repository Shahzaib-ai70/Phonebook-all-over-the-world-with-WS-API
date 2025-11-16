const http = require('http');
const fs = require('fs');
const path = require('path');

// Get the directory where this script is located
const __dirname = path.dirname(__filename);
const htmlFilePath = path.join(__dirname, 'phonebook-web.html');

const server = http.createServer((req, res) => {
    console.log('🌐 Browser request:', req.url);
    
    if (req.url === '/' || req.url === '/index.html') {
        // Serve the phonebook web app
        fs.readFile(htmlFilePath, (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading the app');
                return;
            }
            res.writeHead(200, {'Content-Type': 'text/html'});
            res.end(data);
        });
    } else {
        res.writeHead(404, {'Content-Type': 'text/plain'});
        res.end('Not Found');
    }
});

const port = 8080;
server.listen(port, () => {
    console.log('');
    console.log('🚀 PHONEBOOK WEB APP RUNNING!');
    console.log('═══════════════════════════════════════');
    console.log('🌐 Open in browser: http://localhost:8080');
    console.log('🌍 Network access: http://172.24.112.1:8080');
    console.log('');
    console.log('📱 Features available:');
    console.log('  • Generate phone numbers for 100+ countries');
    console.log('  • Manage interested contacts');
    console.log('  • Multi-language support');
    console.log('  • Mobile-responsive design');
    console.log('═══════════════════════════════════════');
});

// Auto-open browser
const { exec } = require('child_process');
exec('start http://localhost:8080');
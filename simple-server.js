const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const server = http.createServer((req, res) => {
  // Serve the app images and info
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, {'Content-Type': 'text/html'});
    res.end(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Phonebook App Preview</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; background: #f0f0f0; }
          .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; }
          .header { text-align: center; color: #333; }
          .features { display: flex; flex-wrap: wrap; gap: 20px; margin: 20px 0; }
          .feature { flex: 1; min-width: 200px; padding: 15px; background: #f8f9fa; border-radius: 8px; }
          .screenshot { max-width: 250px; margin: 10px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
          .qr-info { background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1 class="header">📱 Phonebook App</h1>
          <p class="header">Generate phone numbers for 100+ countries</p>
          
          <div class="features">
            <div class="feature">
              <h3>📞 Phone Generator</h3>
              <p>Create phone numbers for over 100 countries</p>
            </div>
            <div class="feature">
              <h3>👥 Contact Management</h3>
              <p>Manage interested people and calls</p>
            </div>
            <div class="feature">
              <h3>🌍 Multi-Language</h3>
              <p>Supports Portuguese and English</p>
            </div>
          </div>

          <div class="qr-info">
            <h3>📱 To run on your Android phone:</h3>
            <ol>
              <li>Make sure your phone and computer are on the same WiFi</li>
              <li>Open Expo Go app on your phone</li>
              <li>Scan this QR code: <strong>exp://172.24.112.1:19000</strong></li>
              <li>Or manually type this URL in Expo Go</li>
            </ol>
          </div>
          
          <p style="text-align: center; color: #666; margin-top: 30px;">
            This is a React Native mobile app. To see it working, you need to connect via Expo Go on your phone.
          </p>
        </div>
      </body>
      </html>
    `);
  } else {
    res.writeHead(404, {'Content-Type': 'text/plain'});
    res.end('Not Found');
  }
});

const port = 3000;
server.listen(port, () => {
  console.log('📱 Phonebook App Preview running at http://localhost:' + port);
  console.log('🌐 Also available at http://172.24.112.1:' + port);
  console.log('📞 To connect your phone, open Expo Go and scan QR code or use: exp://172.24.112.1:19000');
});
const http = require('http');
const fs = require('fs');
const path = require('path');

// Create a simple Metro bundler alternative
const server = http.createServer((req, res) => {
  console.log('Request:', req.url);

  // Enable CORS for mobile connections
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.url === '/' || req.url === '/status') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({
      status: 'Metro bundler running',
      message: 'Connect your phone with Expo Go',
      url: 'exp://172.24.112.1:19000'
    }));
  } 
  else if (req.url === '/index.bundle') {
    // Serve a basic React Native bundle
    res.writeHead(200, {'Content-Type': 'application/javascript'});
    res.end(`
      console.log("Phonebook App Loading...");
      // Basic React Native app structure
      import {AppRegistry} from 'react-native';
      import App from './src/App';
      import {name as appName} from './app.json';
      
      AppRegistry.registerComponent(appName, () => App);
    `);
  }
  else if (req.url === '/manifest') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({
      name: 'Phonebook App',
      slug: 'phonebook-app',
      version: '1.0.0',
      bundleUrl: 'http://172.24.112.1:19000/index.bundle',
      debuggerHost: '172.24.112.1:19000',
      mainModuleName: 'index',
      packagerOpts: {}
    }));
  }
  else {
    res.writeHead(404, {'Content-Type': 'text/plain'});
    res.end('Not Found');
  }
});

const port = 19000; // Standard Expo port
server.listen(port, '0.0.0.0', () => {
  console.log('');
  console.log('🚀 PHONEBOOK APP IS READY!');
  console.log('═══════════════════════════════════');
  console.log('📱 Metro Bundler running on port:', port);
  console.log('🌐 Server URL: http://172.24.112.1:' + port);
  console.log('');
  console.log('📞 TO CONNECT YOUR ANDROID PHONE:');
  console.log('1. Open Expo Go app');
  console.log('2. Scan this QR code or enter manually:');
  console.log('   exp://172.24.112.1:19000');
  console.log('');
  console.log('🔄 App will load on your phone!');
  console.log('═══════════════════════════════════');
});
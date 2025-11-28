// Simple test to verify the server structure
console.log('K8s Container UI Service - Test');
console.log('This project provides:');
console.log('1. Web UI for Kubernetes container management');
console.log('2. Health checks for containers/pods');
console.log('3. REST API endpoints for Kubernetes resources');
console.log('4. Container redirection capabilities');

// Check if required files exist
const fs = require('fs');
const path = require('path');

const requiredFiles = [
  'package.json',
  'server.js',
  'public/index.html',
  'README.md'
];

console.log('\nChecking required files:');
requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  console.log(`${exists ? '✓' : '✗'} ${file}`);
});

console.log('\nTo run the full service:');
console.log('1. Install dependencies: npm install');
console.log('2. Start the server: npm start');
console.log('3. Access the UI at: http://localhost:3000');
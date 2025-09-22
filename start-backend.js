#!/usr/bin/env node

// Simple backend startup script that doesn't rely on npm
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Find Node.js executable
const possibleNodePaths = [
    '/opt/homebrew/bin/node',  // Apple Silicon Homebrew
    '/usr/local/bin/node',     // Intel Homebrew
    '/usr/bin/node',           // System node
    process.execPath,          // Current node executable
    'node'                     // Global node (fallback)
];

let nodePath = 'node';
for (const path of possibleNodePaths) {
    try {
        if (path === 'node' || path === process.execPath || fs.existsSync(path)) {
            nodePath = path;
            console.log('Found Node.js at:', nodePath);
            break;
        }
    } catch (error) {
        console.log('Path check failed for:', path);
    }
}

// Backend directory
const backendDir = path.join(__dirname, 'backend');
const appScript = path.join(backendDir, 'src', 'app.js');

console.log('Starting backend from:', backendDir);
console.log('App script:', appScript);

// Start the backend directly with node
const backend = spawn(nodePath, [appScript], {
    cwd: backendDir,
    stdio: 'inherit',
    env: { 
        ...process.env, 
        NODE_ENV: 'production',
        PORT: '3001',
        PATH: process.env.PATH + ':/opt/homebrew/bin:/usr/local/bin'
    }
});

backend.on('error', (error) => {
    console.error('Failed to start backend:', error);
    process.exit(1);
});

backend.on('close', (code) => {
    console.log(`Backend process exited with code ${code}`);
    if (code !== 0) {
        process.exit(code);
    }
});

// Handle SIGTERM gracefully
process.on('SIGTERM', () => {
    console.log('Received SIGTERM, shutting down backend...');
    backend.kill('SIGTERM');
});

process.on('SIGINT', () => {
    console.log('Received SIGINT, shutting down backend...');
    backend.kill('SIGINT');
});
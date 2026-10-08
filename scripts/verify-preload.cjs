// Verifies the bundled preload.cjs exists and exposes contextBridge.
const fs = require('fs');
const path = require('path');

const preloadPath = path.join(__dirname, '../dist-electron/electron/preload.cjs');
if (!fs.existsSync(preloadPath)) {
  console.error('preload.cjs not found — run: npm run build:electron');
  process.exit(1);
}

const src = fs.readFileSync(preloadPath, 'utf8');
if (!src.includes('exposeInMainWorld') || !src.includes('api')) {
  console.error('preload.cjs looks invalid — missing contextBridge export');
  process.exit(1);
}

console.log('preload.cjs: OK');

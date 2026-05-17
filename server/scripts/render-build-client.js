const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const indexHtml = path.resolve(__dirname, '../../client/build/index.html');
const clientDir = path.resolve(__dirname, '../../client');

if (!process.env.RENDER) {
  process.exit(0);
}

if (!fs.existsSync(path.join(clientDir, 'package.json'))) {
  console.warn('⚠️  client/ not found next to server/ — skip client build');
  process.exit(0);
}

if (fs.existsSync(indexHtml)) {
  console.log('✓ client/build already present');
  process.exit(0);
}

console.log('→ Building React client on Render...');
execSync('npm run build:client', {
  stdio: 'inherit',
  cwd: path.join(__dirname, '..'),
  env: { ...process.env, NODE_ENV: 'production', CI: 'true' },
});
console.log('✓ client/build ready');

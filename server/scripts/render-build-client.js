const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const indexHtml = path.resolve(__dirname, '../../client/build/index.html');
const clientDir = path.resolve(__dirname, '../../client');
const clientPkg = path.join(clientDir, 'package.json');

if (process.env.SKIP_CLIENT_BUILD === '1') {
  process.exit(0);
}

if (!fs.existsSync(clientPkg)) {
  console.warn('⚠️  client/ not found at', clientDir);
  process.exit(0);
}

if (fs.existsSync(indexHtml)) {
  console.log('✓ client/build already present');
  process.exit(0);
}

console.log('→ Building React client...');
execSync('npm install --prefix ../client && npm run build --prefix ../client', {
  stdio: 'inherit',
  cwd: path.join(__dirname, '..'),
  env: {
    ...process.env,
    NODE_ENV: 'production',
    CI: 'true',
    GENERATE_SOURCEMAP: 'false',
  },
});

if (!fs.existsSync(indexHtml)) {
  console.error('✗ client/build/index.html still missing after build');
  process.exit(1);
}

console.log('✓ client/build ready');

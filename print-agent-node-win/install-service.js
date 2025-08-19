import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const Service = require('node-windows').Service;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const svc = new Service({
  name: 'WinIPPPrintAgent',
  description: 'Local IPP print agent for discovering printers and sending print jobs',
  script: path.join(__dirname, 'agent.js'),
  wait: 2,
  grow: 0.5,
  maxRetries: 40
});
if (process.argv.includes('uninstall')) {
  svc.on('uninstall', () => console.log('Service uninstalled'));
  svc.uninstall();
} else {
  svc.on('install', () => { console.log('Service installed and started'); svc.start(); });
  svc.install();
}

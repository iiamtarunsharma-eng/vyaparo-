import { spawn } from 'child_process';

const api = spawn('node', ['server/api.js'], { stdio: 'inherit', shell: true });
const vite = spawn('npx', ['vite', '--port', '5173', '--host', '127.0.0.1'], {
  stdio: 'inherit',
  shell: true,
});

function shutdown() {
  api.kill();
  vite.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

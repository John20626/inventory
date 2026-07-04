const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'Gateway', dir: 'gateway', cmd: 'npm', args: ['run', 'dev'] },
  { name: 'AuthService', dir: 'auth-service', cmd: 'npm', args: ['run', 'dev'] },
  { name: 'InventoryService', dir: 'inventory-service', cmd: 'npm', args: ['run', 'dev'] },
  { name: 'EditRequestService', dir: 'edit-request-service', cmd: 'npm', args: ['run', 'dev'] },
  { name: 'ReportService', dir: 'report-service', cmd: 'npm', args: ['run', 'dev'] },
];

const children = [];

console.log('==================================================');
console.log('STARTING ENTERPRISE IMS MICROSERVICES SYSTEM');
console.log('==================================================\n');

services.forEach((service) => {
  console.log(`[Orchestrator] Spawning ${service.name} in ./${service.dir}...`);
  const child = spawn(service.cmd, service.args, {
    cwd: path.join(__dirname, service.dir),
    shell: true,
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach((line) => {
      if (line.trim()) {
        console.log(`[${service.name}] ${line.trim()}`);
      }
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach((line) => {
      if (line.trim()) {
        console.error(`[${service.name} ERROR] ${line.trim()}`);
      }
    });
  });

  child.on('close', (code) => {
    console.log(`[${service.name}] Process exited with code ${code}`);
  });

  children.push(child);
});

// Handle graceful shutdown
const shutdown = () => {
  console.log('\n[Orchestrator] Shutting down all processes...');
  children.forEach((child) => {
    if (child.pid) {
      console.log(`[Orchestrator] Terminating PID ${child.pid}`);
      // On Windows, taskkill is needed to clean up process trees spawned by shell:true
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', child.pid, '/f', '/t'], { stdio: 'ignore' });
      } else {
        child.kill('SIGINT');
      }
    }
  });
  setTimeout(() => {
    console.log('[Orchestrator] Shutdown complete.');
    process.exit(0);
  }, 1000);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

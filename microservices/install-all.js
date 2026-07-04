const { execSync } = require('child_process');
const path = require('path');

const dirs = [
  'gateway',
  'auth-service',
  'inventory-service',
  'edit-request-service',
  'report-service'
];

dirs.forEach((dir) => {
  console.log(`\n=========================================`);
  console.log(`Installing dependencies in: ./${dir}`);
  console.log(`=========================================`);
  
  try {
    execSync('npm install', {
      cwd: path.join(__dirname, dir),
      stdio: 'inherit',
      shell: true
    });
  } catch (err) {
    console.error(`Failed to install dependencies in ./${dir}:`, err.message);
  }

  // If service has prisma folder, run generate
  if (dir !== 'gateway') {
    console.log(`\nGenerating Prisma client in: ./${dir}`);
    try {
      execSync('npx prisma generate', {
        cwd: path.join(__dirname, dir),
        stdio: 'inherit',
        shell: true
      });
    } catch (err) {
      console.error(`Failed to generate Prisma client in ./${dir}:`, err.message);
    }
  }
});

console.log('\n=========================================');
console.log('All installations and Prisma generations complete!');
console.log('=========================================');

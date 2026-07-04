require('dotenv').config();
const app = require('./app');
const logger = require('./config/logger');
const prisma = require('./prisma');

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    // Verify database connectivity
    logger.info('Verifying database connectivity via Prisma ORM...');
    await prisma.$connect();
    logger.info('Database connection established successfully.');

    const server = app.listen(PORT, () => {
      logger.info(`==================================================`);
      logger.info(`SERVER RUNNING IN ${process.env.NODE_ENV || 'development'} MODE ON PORT: http://localhost:${PORT}`);
      logger.info(`==================================================`);
    });

    // Graceful Shutdown listeners
    const handleShutdown = async (signal) => {
      logger.warn(`Received ${signal}. Starting graceful shutdown...`);
      server.close(async () => {
        logger.info('HTTP server closed.');
        await prisma.$disconnect();
        logger.info('Prisma Client disconnected. Process terminating.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
    process.on('SIGINT', () => handleShutdown('SIGINT'));

  } catch (error) {
    logger.error(`Failed to launch server: ${error.message}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();

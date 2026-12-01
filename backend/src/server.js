const path = require('node:path');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
});

const { app } = require('./app');
const { pool } = require('./config/database');

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '0.0.0.0';

let server;
let shuttingDown = false;

async function startServer() {
  try {
    await pool.query('SELECT 1');

    console.log('PostgreSQL connection established.');

    server = app.listen(PORT, HOST, () => {
      console.log('');
      console.log('====================================');
      console.log('       INSTЕVA BACKEND READY');
      console.log('====================================');
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log('Database: Connected');
      console.log('====================================');
      console.log('');
    });

    server.on('error', (error) => {
      console.error('HTTP server error:', error.message);
      process.exitCode = 1;
    });
  } catch (error) {
    console.error('Backend startup failed:', error.message);
    await pool.end().catch(() => {});
    process.exitCode = 1;
  }
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`${signal} received. Shutting down backend...`);

  if (server) {
    server.close(async () => {
      await pool.end();
      console.log('Server and database connections closed.');
      process.exit(0);
    });
  } else {
    await pool.end();
    process.exit(0);
  }
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

void startServer();
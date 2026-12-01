const express = require('express');
const { pool } = require('../config/database');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    return res.status(200).json({
      success: true,
      message: 'Insteva API is healthy.',
      data: {
        api: 'operational',
        database: 'connected',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Health check failed:', error.message);

    return res.status(503).json({
      success: false,
      message: 'Service is temporarily unavailable.',
      data: {
        api: 'operational',
        database: 'disconnected',
      },
    });
  }
});

module.exports = router;
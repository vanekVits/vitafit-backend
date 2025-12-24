const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// 🏋️ API Расписание (schedules)
app.get('/api/schedules', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, u.first_name || ' ' || u.last_name as trainer_name, h.name as hall_name
      FROM schedules s
      JOIN users u ON s.trainer_id = u.id
      JOIN halls h ON s.hall_id = h.id
      ORDER BY s.start_datetime
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 💰 API Абонементы (subscription_plans)
app.get('/api/plans', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM subscription_plans ORDER BY price');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👥 API Тренеры (users с role trainer)
app.get('/api/trainers', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.*, r.role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE r.role_name = 'trainer'
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🏠 API Филиалы (branches)
app.get('/api/branches', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM branches');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'VitaFit Pro API работает!', 
    endpoints: ['/api/schedules', '/api/plans', '/api/trainers', '/api/branches']
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Pro Server на http://localhost:${PORT}`);
});

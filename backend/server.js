const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

// Middleware
app.use(cors()); // Allow frontend to call the API
app.use(express.json()); // Parse JSON request bodies

// --- API Endpoints ---

// Root route so it doesn't show "Cannot GET /"
app.get('/', (req, res) => {
  res.send('Vehicle Rental Backend API is running successfully. Please use the frontend app to view the site.');
});

// 1. Get all vehicles (used in Fleet and Home pages)
app.get('/api/vehicles', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM vehicle');
    res.json(rows);
  } catch (err) {
    console.error('Failed to fetch vehicles:', err);
    res.status(500).json({ error: 'Database error while fetching vehicles' });
  }
});

// 2. Get specific vehicle by ID (used in Booking page)
app.get('/api/vehicles/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM vehicle WHERE vehicle_id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Failed to fetch vehicle:', err);
    res.status(500).json({ error: 'Database error while fetching vehicle details' });
  }
});

// 3. Create a new booking
app.post('/api/bookings', async (req, res) => {
  // Extracting data from request body
  const { customer_id, vehicle_id, pickup_location_id, drop_location_id, start_date, end_date } = req.body;
  
  try {
    const query = `
      INSERT INTO booking 
      (customer_id, vehicle_id, pickup_location_id, drop_location_id, start_date, end_date) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [customer_id, vehicle_id, pickup_location_id, drop_location_id, start_date, end_date]);
    
    // Update vehicle status to Rented
    await db.query('UPDATE vehicle SET status = "Rented" WHERE vehicle_id = ?', [vehicle_id]);

    res.status(201).json({ 
      message: 'Booking created successfully', 
      booking_id: result.insertId 
    });
  } catch (err) {
    console.error('Failed to create booking:', err);
    res.status(500).json({ error: 'Database error while creating booking' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend Server is running on http://localhost:${PORT}`);
});
const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors()); // Allow requests from frontend
app.use(express.json()); // Allow server to read JSON data

// ==========================================
// API ENDPOINTS
// ==========================================

// 1. Get all available vehicles
app.get('/api/vehicles', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM vehicle WHERE status = 'Available'");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
});

// 2. Get all customers
app.get('/api/customers', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM customer");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
});

// 3. Create a new booking using our Stored Procedure!
app.post('/api/bookings', async (req, res) => {
    const { customer_id, vehicle_id, pickup_loc, drop_loc, start_date, end_date, amount, payment_method } = req.body;
    
    try {
        await db.query(
            "CALL sp_CreateBookingWithPayment(?, ?, ?, ?, ?, ?, ?, ?)",
            [customer_id, vehicle_id, pickup_loc, drop_loc, start_date, end_date, amount, payment_method]
        );
        res.status(201).json({ message: "Booking successful!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to create booking" });
    }
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running live on http://localhost:${PORT}`);
});

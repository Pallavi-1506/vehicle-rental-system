const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

// Middleware
app.use(cors()); // Allow frontend to call the API
app.use(express.json()); // Parse JSON request bodies

// --- API Endpoints ---

// 1. Get all vehicles (used in Fleet and Home pages)
app.get('/api/vehicles', async (req, res) => {
  try {
    const query = `
      SELECT v.*, 
             (SELECT MAX(end_date) FROM booking b 
              WHERE b.vehicle_id = v.vehicle_id 
                AND b.status IN ('Confirmed', 'Active') 
                AND b.end_date >= CURDATE()) AS available_from_date
      FROM vehicle v
    `;
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    console.error('Failed to fetch vehicles:', err);
    res.status(500).json({ error: 'Database error while fetching vehicles' });
  }
});

// 2. Get specific vehicle by ID (used in Booking page)
app.get('/api/vehicles/:id', async (req, res) => {
  try {
    const query = `
      SELECT v.*, 
             (SELECT MAX(end_date) FROM booking b 
              WHERE b.vehicle_id = v.vehicle_id 
                AND b.status IN ('Confirmed', 'Active') 
                AND b.end_date >= CURDATE()) AS available_from_date
      FROM vehicle v 
      WHERE v.vehicle_id = ?
    `;
    const [rows] = await db.query(query, [req.params.id]);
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
  const { 
    name, email, phone, driving_license_no, // Customer details
    vehicle_id, pickup_location_id, drop_location_id, start_date, end_date // Booking details
  } = req.body;
  
  try {
    // 1. Check if customer exists by email or driving_license_no
    let customer_id;
    const [existingCustomers] = await db.query(
      'SELECT customer_id FROM customer WHERE email = ? OR driving_license_no = ?',
      [email, driving_license_no]
    );

    if (existingCustomers.length > 0) {
      customer_id = existingCustomers[0].customer_id;
    } else {
      // 2. Create new customer
      const [newCustomer] = await db.query(
        'INSERT INTO customer (name, email, phone, driving_license_no) VALUES (?, ?, ?, ?)',
        [name, email, phone, driving_license_no]
      );
      customer_id = newCustomer.insertId;
    }

    // 3. Fetch vehicle details to calculate total_amount
    const [vehicles] = await db.query('SELECT rent_per_day FROM vehicle WHERE vehicle_id = ?', [vehicle_id]);
    if (vehicles.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    const rent_per_day = vehicles[0].rent_per_day;

    // Calculate days between start_date and end_date
    const startDateObj = new Date(start_date);
    const endDateObj = new Date(end_date);
    const diffTime = Math.abs(endDateObj - startDateObj);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    const total_amount = (diffDays > 0 ? diffDays : 1) * rent_per_day; // At least 1 day

    // 4. Create booking
    const bookingQuery = `
      INSERT INTO booking 
      (customer_id, vehicle_id, pickup_location_id, drop_location_id, start_date, end_date, total_amount, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Confirmed')
    `;
    const [bookingResult] = await db.query(bookingQuery, [
      customer_id, vehicle_id, pickup_location_id, drop_location_id, start_date, end_date, total_amount
    ]);
    
    // 5. Update vehicle status to Rented
    await db.query('UPDATE vehicle SET status = "Rented" WHERE vehicle_id = ?', [vehicle_id]);

    res.status(201).json({ 
      message: 'Booking created successfully', 
      booking_id: bookingResult.insertId,
      total_amount: total_amount
    });
  } catch (err) {
    console.error('Failed to create booking:', err);
    res.status(500).json({ error: err.sqlMessage || err.message || 'Database error while creating booking' });
  }
});

// 4. Get all locations (used in Booking form)
app.get('/api/locations', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM location');
    res.json(rows);
  } catch (err) {
    console.error('Failed to fetch locations:', err);
    res.status(500).json({ error: 'Database error while fetching locations' });
  }
});

// 5. Admin Login
app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [admins] = await db.query('SELECT * FROM admin WHERE email = ? AND password = ?', [email, password]);
    if (admins.length > 0) {
      // In a real app, return a JWT token here
      res.json({ message: 'Login successful', admin_id: admins[0].admin_id });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (err) {
    console.error('Admin login failed:', err);
    res.status(500).json({ error: 'Database error during login' });
  }
});

// 6. Add new vehicle (Admin only)
app.post('/api/vehicles', async (req, res) => {
  const { brand, model, year, registration_no, vehicle_type, rent_per_day, image } = req.body;
  try {
    const query = `
      INSERT INTO vehicle 
      (brand, model, year, registration_no, vehicle_type, rent_per_day, status) 
      VALUES (?, ?, ?, ?, ?, ?, 'Available')
    `;
    const [result] = await db.query(query, [brand, model, year, registration_no, vehicle_type, rent_per_day]);
    res.status(201).json({ message: 'Vehicle added successfully', vehicle_id: result.insertId });
  } catch (err) {
    console.error('Failed to add vehicle:', err);
    res.status(500).json({ error: 'Database error while adding vehicle' });
  }
});

// 7. Update vehicle status (Admin only)
app.put('/api/vehicles/:id/status', async (req, res) => {
  const { status } = req.body;
  const vehicleId = req.params.id;
  try {
    const [result] = await db.query('UPDATE vehicle SET status = ? WHERE vehicle_id = ?', [status, vehicleId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json({ message: 'Vehicle status updated successfully' });
  } catch (err) {
    console.error('Failed to update vehicle status:', err);
    res.status(500).json({ error: 'Database error while updating status' });
  }
});

// 7b. Delete vehicle (Admin only)
app.delete('/api/vehicles/:id', async (req, res) => {
  const vehicleId = req.params.id;
  try {
    const [result] = await db.query('DELETE FROM vehicle WHERE vehicle_id = ?', [vehicleId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (err) {
    console.error('Failed to delete vehicle:', err);
    // Trigger 4: Catch MySQL SIGNAL exceptions or Foreign Key constraints
    if (err.sqlState === '45000' || err.code === 'ER_SIGNAL_EXCEPTION' || err.message.includes('45000')) {
      res.status(400).json({ error: err.sqlMessage || err.message });
    } else if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
      res.status(400).json({ error: 'Error: Cannot delete vehicle with historical booking data. Please mark its status as Maintenance or Retired instead.' });
    } else {
      res.status(500).json({ error: 'Database error while deleting vehicle' });
    }
  }
});

// 8. Get customer dashboard data
app.get('/api/customers/:email/dashboard', async (req, res) => {
  const { email } = req.params;
  
  try {
    // 1. Fetch customer details
    const [customers] = await db.query('SELECT * FROM customer WHERE email = ?', [email]);
    if (customers.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    const customer = customers[0];

    // 2. Fetch customer bookings with vehicle details
    const query = `
      SELECT 
        b.booking_id, b.start_date, b.end_date, b.total_amount, b.status as booking_status,
        v.brand, v.model, v.vehicle_type
      FROM booking b
      JOIN vehicle v ON b.vehicle_id = v.vehicle_id
      WHERE b.customer_id = ?
      ORDER BY b.start_date DESC
    `;
    const [bookings] = await db.query(query, [customer.customer_id]);

    res.json({
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone
      },
      bookings: bookings
    });
  } catch (err) {
    res.status(500).json({ error: 'Database error while fetching dashboard data' });
  }
});

// 9. Cancel a booking (Customer)
app.put('/api/bookings/:id/cancel', async (req, res) => {
  const bookingId = req.params.id;
  try {
    // 1. Get the booking to find the vehicle_id
    const [bookings] = await db.query('SELECT vehicle_id, status FROM booking WHERE booking_id = ?', [bookingId]);
    if (bookings.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const booking = bookings[0];
    if (booking.status === 'Cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }

    // 2. Update booking status
    await db.query('UPDATE booking SET status = "Cancelled" WHERE booking_id = ?', [bookingId]);
    
    // 3. Update vehicle status to Available
    await db.query('UPDATE vehicle SET status = "Available" WHERE vehicle_id = ?', [booking.vehicle_id]);
    
    res.json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    console.error('Failed to cancel booking:', err);
    res.status(500).json({ error: 'Database error while cancelling booking' });
  }
});

// 10. Delete a booking (Admin) - Used for Trigger 3 testing
app.delete('/api/bookings/:id', async (req, res) => {
  const bookingId = req.params.id;
  try {
    const [result] = await db.query('DELETE FROM booking WHERE booking_id = ?', [bookingId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json({ message: 'Booking deleted successfully' });
  } catch (err) {
    console.error('Failed to delete booking:', err);
    // Trigger 3: Catch MySQL SIGNAL exceptions for active bookings
    if (err.sqlState === '45000' || err.code === 'ER_SIGNAL_EXCEPTION' || err.message.includes('45000')) {
      res.status(400).json({ error: err.sqlMessage || err.message });
    } else {
      res.status(500).json({ error: 'Database error while deleting booking' });
    }
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend Server is running on http://localhost:${PORT}`);
});

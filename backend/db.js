require('dotenv').config();
const mysql = require('mysql2');

// Create a connection pool to MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Pallavi*15*1',
  database: process.env.DB_NAME || 'vehicle_rental',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to MySQL database:', err.message);
    if (err.code === 'ER_BAD_DB_ERROR') {
      console.error('Please make sure you have run schema.sql to create the vehicle_rental database.');
    }
  } else {
    console.log('Successfully connected to MySQL database.');
    connection.release();
  }
});

// Export promise-based pool for async/await usage
module.exports = pool.promise()

const fs = require('fs');

const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Lisa', 'Daniel', 'Nancy', 'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson'];
const domains = ['example.com', 'mail.com', 'test.com', 'fleet.org', 'drive.net'];

const locations = [
  "Downtown Central Hub", "International Airport T1", "International Airport T2", 
  "Westside Station", "Eastgate Mall", "Northside Business Park", 
  "Southview Plaza", "Tech District", "University Campus", "Oceanfront Hotel"
];

const carData = [
  { brand: 'Toyota', models: [{m: 'Camry', t: 'Sedan', r: 50}, {m: 'Corolla', t: 'Sedan', r: 40}, {m: 'RAV4', t: 'SUV', r: 65}, {m: 'Highlander', t: 'SUV', r: 80}] },
  { brand: 'Honda', models: [{m: 'Civic', t: 'Sedan', r: 45}, {m: 'Accord', t: 'Sedan', r: 55}, {m: 'CR-V', t: 'SUV', r: 70}] },
  { brand: 'Ford', models: [{m: 'Mustang', t: 'Coupe', r: 120}, {m: 'Explorer', t: 'SUV', r: 85}, {m: 'Escape', t: 'SUV', r: 65}] },
  { brand: 'Tesla', models: [{m: 'Model 3', t: 'Electric', r: 100}, {m: 'Model Y', t: 'Electric', r: 110}, {m: 'Model S', t: 'Electric', r: 150}] },
  { brand: 'BMW', models: [{m: '3 Series', t: 'Sedan', r: 90}, {m: 'X3', t: 'Luxury SUV', r: 110}, {m: 'X5', t: 'Luxury SUV', r: 140}] },
  { brand: 'Mercedes-Benz', models: [{m: 'C-Class', t: 'Sedan', r: 95}, {m: 'GLC', t: 'Luxury SUV', r: 120}] },
  { brand: 'Audi', models: [{m: 'A4', t: 'Sedan', r: 90}, {m: 'Q5', t: 'Luxury SUV', r: 115}] },
  { brand: 'Hyundai', models: [{m: 'Elantra', t: 'Sedan', r: 40}, {m: 'Tucson', t: 'SUV', r: 60}, {m: 'Ioniq 5', t: 'Electric', r: 85}] },
  { brand: 'Kia', models: [{m: 'Forte', t: 'Sedan', r: 38}, {m: 'Sportage', t: 'SUV', r: 60}, {m: 'EV6', t: 'Electric', r: 90}] },
  { brand: 'Chevrolet', models: [{m: 'Malibu', t: 'Sedan', r: 45}, {m: 'Equinox', t: 'SUV', r: 65}, {m: 'Tahoe', t: 'SUV', r: 110}] }
];

const generateRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomItem = (arr) => arr[generateRandomInt(0, arr.length - 1)];

let sql = `-- Realistic Vehicle Rental System Data Seed
-- Generated automatically
USE vehicle_rental;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE admin;
TRUNCATE TABLE maintenance;
TRUNCATE TABLE payment;
TRUNCATE TABLE booking;
TRUNCATE TABLE location;
TRUNCATE TABLE vehicle;
TRUNCATE TABLE customer;
SET FOREIGN_KEY_CHECKS = 1;

-- ADMINS
INSERT INTO admin (email, password) VALUES
('admin1@fleet.com', 'adminpass123'),
('admin2@fleet.com', 'adminpass123'),
('admin3@fleet.com', 'adminpass123');

-- LOCATIONS
INSERT INTO location (location_name, address) VALUES
`;

for (let i = 0; i < locations.length; i++) {
  sql += `('${locations[i]}', '${generateRandomInt(100, 9999)} ${getRandomItem(lastNames)} St, Metropolis')`;
  sql += (i === locations.length - 1) ? ';\n\n' : ',\n';
}

sql += `-- CUSTOMERS (100 Rows)\nINSERT INTO customer (name, email, phone, address, driving_license_no) VALUES\n`;
let customers = [];
for (let i = 1; i <= 100; i++) {
  const fName = getRandomItem(firstNames);
  const lName = getRandomItem(lastNames);
  const name = `${fName} ${lName}`;
  const email = `${fName.toLowerCase()}.${lName.toLowerCase()}${generateRandomInt(1, 99)}@${getRandomItem(domains)}`;
  const phone = `+1-555-${generateRandomInt(100, 999)}-${generateRandomInt(1000, 9999)}`;
  const address = `${generateRandomInt(10, 9999)} ${getRandomItem(lastNames)} Ave, Apt ${generateRandomInt(1, 100)}`;
  const dl = `DL-${generateRandomInt(1000, 9999)}-${String.fromCharCode(65+generateRandomInt(0,25))}${String.fromCharCode(65+generateRandomInt(0,25))}`;
  
  customers.push(i);
  sql += `('${name}', '${email}', '${phone}', '${address}', '${dl}')`;
  sql += (i === 100) ? ';\n\n' : ',\n';
}

sql += `-- VEHICLES (100 Rows)\nINSERT INTO vehicle (brand, model, year, registration_no, vehicle_type, rent_per_day, status) VALUES\n`;
let vehicles = [];
for (let i = 1; i <= 100; i++) {
  const brandData = getRandomItem(carData);
  const modelData = getRandomItem(brandData.models);
  const year = generateRandomInt(2018, 2024);
  const reg = `REG-${generateRandomInt(100, 999)}-${String.fromCharCode(65+generateRandomInt(0,25))}${String.fromCharCode(65+generateRandomInt(0,25))}`;
  
  // Distribute status mostly Available (80%), some Rented (15%), few Maintenance (5%)
  let status = 'Available';
  const statusRoll = Math.random();
  if (statusRoll > 0.95) status = 'Maintenance';
  else if (statusRoll > 0.80) status = 'Rented';

  vehicles.push({id: i, rate: modelData.r});
  sql += `('${brandData.brand}', '${modelData.m}', ${year}, '${reg}', '${modelData.t}', ${modelData.r}, '${status}')`;
  sql += (i === 100) ? ';\n\n' : ',\n';
}

sql += `-- BOOKINGS (250 Rows)\nINSERT INTO booking (customer_id, vehicle_id, pickup_location_id, drop_location_id, start_date, end_date, total_amount, status) VALUES\n`;
let bookings = [];
for (let i = 1; i <= 250; i++) {
  const customerId = getRandomItem(customers);
  const vehicle = getRandomItem(vehicles);
  const pickupLoc = generateRandomInt(1, 10);
  const dropLoc = generateRandomInt(1, 10);
  
  // Generate random dates within last year and next month
  const now = new Date();
  const daysOffset = generateRandomInt(-300, 30);
  const startDate = new Date(now.getTime() + (daysOffset * 24 * 60 * 60 * 1000));
  const rentalDuration = generateRandomInt(1, 14); // 1 to 14 days
  const endDate = new Date(startDate.getTime() + (rentalDuration * 24 * 60 * 60 * 1000));
  
  const startStr = startDate.toISOString().slice(0, 19).replace('T', ' ');
  const endStr = endDate.toISOString().slice(0, 19).replace('T', ' ');
  const totalAmount = vehicle.rate * rentalDuration;

  let bStatus = 'Completed';
  if (daysOffset > 0) bStatus = 'Confirmed';
  if (daysOffset <= 0 && daysOffset + rentalDuration >= 0) bStatus = 'Active'; // Actually we use 'Confirmed'/'Completed' in our system
  if (bStatus === 'Active') bStatus = 'Confirmed'; 

  bookings.push({id: i, total: totalAmount, start: startDate});
  sql += `(${customerId}, ${vehicle.id}, ${pickupLoc}, ${dropLoc}, '${startStr}', '${endStr}', ${totalAmount}, '${bStatus}')`;
  sql += (i === 250) ? ';\n\n' : ',\n';
}

sql += `-- PAYMENTS (250 Rows)\nINSERT INTO payment (booking_id, payment_date, amount, payment_method, payment_status) VALUES\n`;
const methods = ['Credit Card', 'Debit Card', 'PayPal', 'Stripe'];
for (let i = 1; i <= 250; i++) {
  const b = bookings[i-1];
  const method = getRandomItem(methods);
  const pDateStr = b.start.toISOString().slice(0, 19).replace('T', ' ');
  
  sql += `(${b.id}, '${pDateStr}', ${b.total}, '${method}', 'Completed')`;
  sql += (i === 250) ? ';\n\n' : ',\n';
}

sql += `-- MAINTENANCE (20 Rows)\nINSERT INTO maintenance (vehicle_id, service_date, description, cost) VALUES\n`;
const desc = ['Oil Change & Filter', 'Tire Rotation', 'Brake Pad Replacement', 'Battery Check & Replace', 'Deep Cleaning', 'Engine Diagnostics', 'Transmission Fluid Change'];
for (let i = 1; i <= 20; i++) {
  const vId = generateRandomInt(1, 100);
  const now = new Date();
  const daysOffset = generateRandomInt(-180, 0);
  const sDate = new Date(now.getTime() + (daysOffset * 24 * 60 * 60 * 1000)).toISOString().slice(0, 10);
  const description = getRandomItem(desc);
  const cost = generateRandomInt(50, 800);
  
  sql += `(${vId}, '${sDate}', '${description}', ${cost})`;
  sql += (i === 20) ? ';\n\n' : ',\n';
}

fs.writeFileSync('large_seed_data.sql', sql);
console.log('Successfully generated large_seed_data.sql with realistic distributions.');
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { getVehicleById } from '../../services/api';
import './Booking.css';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  
  useEffect(() => {
    getVehicleById(id).then(setVehicle);
  }, [id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Booking Submitted Successfully!');
    navigate('/dashboard');
  };

  if (!vehicle) return <div className="container" style={{paddingTop: '100px'}}>Loading...</div>;

  return (
    <div className="booking-page container">
      <div className="booking-header">
        <h1 className="section-title">Complete Your Booking</h1>
      </div>
      
      <div className="booking-grid">
        <div className="booking-form-container glass-panel">
          <h2>Reservation Details</h2>
          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label>Pickup Location</label>
              <select required>
                <option value="">Select Location</option>
                <option value="1">Downtown Hub</option>
                <option value="2">Airport Terminal 1</option>
              </select>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Pickup Date</label>
                <input type="date" required />
              </div>
              <div className="form-group">
                <label>Dropoff Date</label>
                <input type="date" required />
              </div>
            </div>
            
            <hr className="divider" />
            
            <h2>Personal Information</h2>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="John Doe" required />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input type="email" placeholder="john@example.com" required />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input type="tel" placeholder="+1 (555) 000-0000" required />
              </div>
            </div>
            
            <Button type="submit" variant="primary" size="lg" className="submit-btn">
              Confirm & Pay
            </Button>
          </form>
        </div>
        
        <div className="booking-summary glass-panel">
          <h2>Vehicle Summary</h2>
          <img src={vehicle.image} alt={vehicle.brand} className="summary-img" />
          <h3>{vehicle.brand} {vehicle.model}</h3>
          
          <div className="summary-details">
            <div className="summary-row">
              <span>Daily Rate</span>
              <span>${vehicle.rent_per_day}</span>
            </div>
            <div className="summary-row">
              <span>Taxes & Fees</span>
              <span>$50.00</span>
            </div>
            <hr className="divider" />
            <div className="summary-row total">
              <span>Total Estimation</span>
              <span className="accent-text">${vehicle.rent_per_day + 50}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;

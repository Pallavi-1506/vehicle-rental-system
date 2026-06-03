import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { getVehicleById, getLocations, createBooking } from '../../services/api';
import { getVehicleImage } from '../../utils/imageMapper';
import './Booking.css';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [locations, setLocations] = useState([]);
  
  // Form state
  const [formData, setFormData] = useState({
    pickup_location_id: '',
    drop_location_id: '',
    start_date: '',
    end_date: '',
    name: '',
    email: '',
    phone: '',
    driving_license_no: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rentalDays, setRentalDays] = useState(1);

  useEffect(() => {
    getVehicleById(id).then(setVehicle);
    getLocations().then(setLocations);
  }, [id]);

  // Calculate rental days dynamically when dates change
  useEffect(() => {
    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      
      const timeDiff = end.getTime() - start.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (daysDiff > 0) {
        setRentalDays(daysDiff);
      } else {
        setRentalDays(1); // Enforce minimum 1 day
      }
    } else {
      setRentalDays(1);
    }
  }, [formData.start_date, formData.end_date]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const payload = {
        ...formData,
        vehicle_id: id
      };
      
      await createBooking(payload);
      
      // Save email to localStorage so dashboard can pick it up
      localStorage.setItem('customer_email', formData.email);
      
      alert('Booking Submitted Successfully!');
      navigate('/dashboard'); // or back to fleet/home
    } catch (err) {
      setError(err.message || 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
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
          {error && <div className="error-message" style={{color: '#ff4d4d', marginBottom: '1rem'}}>{error}</div>}
          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-row">
              <div className="form-group">
                <label>Pickup Location</label>
                <select name="pickup_location_id" value={formData.pickup_location_id} onChange={handleInputChange} required>
                  <option value="">Select Pickup Location</option>
                  {locations.map(loc => (
                    <option key={loc.location_id} value={loc.location_id}>{loc.location_name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Dropoff Location</label>
                <select name="drop_location_id" value={formData.drop_location_id} onChange={handleInputChange} required>
                  <option value="">Select Dropoff Location</option>
                  {locations.map(loc => (
                    <option key={loc.location_id} value={loc.location_id}>{loc.location_name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Pickup Date</label>
                <input type="date" name="start_date" value={formData.start_date} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Dropoff Date</label>
                <input type="date" name="end_date" value={formData.end_date} onChange={handleInputChange} required />
              </div>
            </div>
            
            <hr className="divider" />
            
            <h2>Personal Information</h2>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="John Doe" required />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="john@example.com" required />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+1 (555) 000-0000" required />
              </div>
            </div>

            <div className="form-group">
              <label>Driving License No.</label>
              <input type="text" name="driving_license_no" value={formData.driving_license_no} onChange={handleInputChange} placeholder="DL-XXXX-XXXX" required />
            </div>
            
            <Button type="submit" variant="primary" size="lg" className="submit-btn" disabled={loading}>
              {loading ? 'Processing...' : 'Confirm & Pay'}
            </Button>
          </form>
        </div>
        
        <div className="booking-summary glass-panel">
          <h2>Vehicle Summary</h2>
          <img 
            src={getVehicleImage(vehicle.brand, vehicle.vehicle_type, vehicle.image)} 
            alt={vehicle.brand} 
            className="summary-img" 
          />
          <h3>{vehicle.brand} {vehicle.model}</h3>
          
          <div className="summary-details">
            <div className="summary-row">
              <span>Rental Duration</span>
              <span>{rentalDays} {rentalDays === 1 ? 'Day' : 'Days'}</span>
            </div>
            <div className="summary-row">
              <span>Daily Rate</span>
              <span>${vehicle.rent_per_day}</span>
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${(parseFloat(vehicle.rent_per_day) * rentalDays).toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Taxes & Fees</span>
              <span>$50.00</span>
            </div>
            <hr className="divider" />
            <div className="summary-row total">
              <span>Total Amount</span>
              <span className="accent-text">${(parseFloat(vehicle.rent_per_day) * rentalDays + 50).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;

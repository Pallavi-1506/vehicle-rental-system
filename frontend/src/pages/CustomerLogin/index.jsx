import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomerDashboard } from '../../services/api';
import Button from '../../components/Button';
import './CustomerLogin.css';

const CustomerLogin = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Test if the customer exists by fetching their dashboard
      await getCustomerDashboard(email);
      
      // If it doesn't throw an error, the customer exists!
      localStorage.setItem('customer_email', email);
      navigate('/dashboard');
    } catch (err) {
      if (err.message === 'Failed to fetch dashboard data' || err.message.includes('not found') || err.message.includes('404')) {
        setError('No bookings found for this email address. Please check your spelling or make a new booking!');
      } else {
        setError('An error occurred while trying to find your bookings. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-login-page container">
      <div className="login-container glass-panel">
        <h1 className="login-title">Find My Booking</h1>
        <p className="login-subtitle">Enter the email address you used to book your vehicle.</p>
        
        {error && <div className="error-message" style={{color: '#ff4d4d', marginBottom: '1rem', backgroundColor: 'rgba(255, 77, 77, 0.1)', padding: '10px', borderRadius: '5px'}}>{error}</div>}
        
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input 
              type="email" 
              id="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="john@example.com" 
              required 
            />
          </div>
          
          <Button 
            type="submit" 
            variant="primary" 
            className="full-width" 
            disabled={loading}
          >
            {loading ? 'Searching...' : 'Find Bookings'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default CustomerLogin;

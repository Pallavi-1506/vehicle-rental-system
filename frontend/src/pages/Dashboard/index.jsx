import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCustomerDashboard, cancelBooking } from '../../services/api';
import { getVehicleImage } from '../../utils/imageMapper';
import './Dashboard.css';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const fetchDashboard = async () => {
    const email = localStorage.getItem('customer_email');
    
    if (!email) {
      setLoading(false);
      return; // No email means no active session
    }

    try {
      const dashboardData = await getCustomerDashboard(email);
      setData(dashboardData);
    } catch (err) {
      console.error("Dashboard error:", err);
      // If customer not found, clear local storage
      if (err.message.includes('not found') || err.message.includes('404')) {
        localStorage.removeItem('customer_email');
      }
      setError("Failed to load dashboard data. Your session may have expired.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await cancelBooking(bookingId);
        alert('Booking cancelled successfully!');
        // Refresh dashboard data
        fetchDashboard();
      } catch (err) {
        alert(err.message || 'Failed to cancel booking.');
      }
    }
  };

  if (loading) {
    return <div className="container" style={{paddingTop: '100px'}}>Loading dashboard...</div>;
  }

  if (!data) {
    return (
      <div className="dashboard-page container" style={{textAlign: 'center', paddingTop: '100px'}}>
        <h2>No Active Session</h2>
        <p style={{marginTop: '1rem', color: 'var(--text-secondary)'}}>
          You don't have an active session. If you have booked before, please find your booking.
        </p>
        <div style={{marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center'}}>
          <Link to="/login" className="btn btn-outline">
            Find Booking
          </Link>
          <Link to="/fleet" className="btn btn-primary">
            View Our Fleet
          </Link>
        </div>
      </div>
    );
  }

  const { customer, bookings } = data;

  return (
    <div className="dashboard-page container">
      <div className="dashboard-header">
        <h1 className="section-title">My Dashboard</h1>
      </div>
      
      <div className="dashboard-grid">
        <div className="dashboard-sidebar glass-panel">
          <div className="user-profile">
            <div className="avatar">{customer.name.substring(0, 2).toUpperCase()}</div>
            <h3>{customer.name}</h3>
            <p>{customer.email}</p>
            <p style={{fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-secondary)'}}>{customer.phone}</p>
          </div>
          <nav className="dashboard-nav">
            <a href="#" className="active">My Bookings</a>
            <a href="#">Payment Methods</a>
            <a href="#">Settings</a>
            <a href="#" onClick={(e) => {
              e.preventDefault();
              localStorage.removeItem('customer_email');
              window.location.href = '/';
            }} style={{color: '#ff4d4d'}}>Logout</a>
          </nav>
        </div>
        
        <div className="dashboard-content">
          <div className="glass-panel content-panel">
            <h2>Your Bookings</h2>
            
            {bookings.length === 0 ? (
              <p style={{color: 'var(--text-secondary)', marginTop: '1rem'}}>You have no bookings yet.</p>
            ) : (
              <div className="booking-list">
                {bookings.map((booking) => {
                  const startDate = new Date(booking.start_date).toLocaleDateString();
                  const endDate = new Date(booking.end_date).toLocaleDateString();
                  
                  return (
                    <div className="booking-item" key={booking.booking_id}>
                      <div style={{marginRight: '1.5rem', flexShrink: 0}}>
                        <img 
                          src={getVehicleImage(booking.brand, booking.vehicle_type, booking.image)} 
                          alt={booking.brand} 
                          style={{width: '120px', height: '80px', objectFit: 'cover', borderRadius: '8px'}} 
                        />
                      </div>
                      <div className="booking-info">
                        <h4>{booking.brand} {booking.model}</h4>
                        <p className="booking-dates">{startDate} - {endDate}</p>
                        <p style={{fontSize: '0.9rem', color: 'var(--text-primary)', marginTop: '0.5rem'}}>
                          Total: <span className="accent-text">${booking.total_amount}</span>
                        </p>
                      </div>
                      <div className="booking-action" style={{textAlign: 'right'}}>
                        <span className={`status-badge status-${booking.booking_status.toLowerCase()}`}>
                          {booking.booking_status}
                        </span>
                        <div style={{marginTop: '1rem'}}>
                          {(booking.booking_status === 'Pending' || booking.booking_status === 'Confirmed' || booking.booking_status === 'Active') && (
                            <button 
                              className="btn btn-outline btn-sm"
                              style={{color: '#ff4d4d', borderColor: '#ff4d4d'}}
                              onClick={() => handleCancelBooking(booking.booking_id)}
                            >
                              Cancel Booking
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
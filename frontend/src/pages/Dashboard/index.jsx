import React from 'react';
import './Dashboard.css';

const Dashboard = () => {
  return (
    <div className="dashboard-page container">
      <div className="dashboard-header">
        <h1 className="section-title">My Dashboard</h1>
      </div>
      
      <div className="dashboard-grid">
        <div className="dashboard-sidebar glass-panel">
          <div className="user-profile">
            <div className="avatar">JD</div>
            <h3>John Doe</h3>
            <p>john@example.com</p>
          </div>
          <nav className="dashboard-nav">
            <a href="#" className="active">Active Bookings</a>
            <a href="#">Booking History</a>
            <a href="#">Payment Methods</a>
            <a href="#">Settings</a>
          </nav>
        </div>
        
        <div className="dashboard-content">
          <div className="glass-panel content-panel">
            <h2>Active Bookings</h2>
            <div className="booking-list">
              <div className="booking-item">
                <div className="booking-info">
                  <h4>Tesla Model S Plaid</h4>
                  <p className="booking-dates">Oct 15, 2024 - Oct 18, 2024</p>
                  <span className="status-badge status-confirmed">Confirmed</span>
                </div>
                <div className="booking-action">
                  <button className="btn btn-outline btn-sm">View Details</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

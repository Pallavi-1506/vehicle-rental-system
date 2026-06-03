import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import VehicleCard from '../../components/VehicleCard';
import { getVehicles } from '../../services/api';
import './Home.css';

const Home = () => {
  const [featuredVehicles, setFeaturedVehicles] = useState([]);

  useEffect(() => {
    getVehicles().then(data => {
      const availableCars = data.filter(v => v.status === 'Available');
      setFeaturedVehicles(availableCars.slice(0, 3));
    });
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content container">
          <h1 className="hero-title">
            Experience <br/> <span className="highlight">True Power.</span>
          </h1>
          <p className="hero-subtitle">
            Rent premium, luxury, and performance vehicles for your next journey. No compromises.
          </p>
          <div className="hero-actions">
            <Link to="/fleet">
              <Button variant="primary" size="lg">Explore Fleet</Button>
            </Link>
          </div>
        </div>
        <div className="hero-overlay"></div>
        <div className="hero-background" style={{ backgroundImage: "url('/hero_car_bg.png')" }}></div>
      </section>

      {/* Featured Vehicles Section */}
      <section className="featured-section container">
        <div className="section-header">
          <h2 className="section-title">Featured Vehicles</h2>
          <Link to="/fleet" className="view-all-link">View All</Link>
        </div>
        
        <div className="vehicle-grid">
          {featuredVehicles.map(vehicle => (
            <VehicleCard key={vehicle.vehicle_id} vehicle={vehicle} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
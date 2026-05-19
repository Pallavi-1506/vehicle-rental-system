import React from 'react';
import { Link } from 'react-router-dom';
import { Fuel, Settings, Users } from 'lucide-react';
import Button from '../Button';
import './VehicleCard.css';

const VehicleCard = ({ vehicle }) => {
  const { vehicle_id, brand, model, year, vehicle_type, rent_per_day, status, image } = vehicle;
  
  const isAvailable = status?.trim()?.toLowerCase() === 'available';

  // Fallback image if none provided
  const imageUrl = image || `https://source.unsplash.com/800x600/?${brand},car,${model}`;

  return (
    <div className="vehicle-card glass-panel">
      <div className="vehicle-image-container">
        <img src={imageUrl} alt={`${brand} ${model}`} className="vehicle-image" />
        <div className={`status-badge ${isAvailable ? 'status-available' : 'status-rented'}`}>
          {status}
        </div>
      </div>
      
      <div className="vehicle-info">
        <div className="vehicle-header">
          <h3 className="vehicle-title">{brand} {model} <span className="vehicle-year">{year}</span></h3>
          <div className="vehicle-price">
            <span className="price-amount">${rent_per_day}</span>
            <span className="price-period">/day</span>
          </div>
        </div>
        
        <div className="vehicle-features">
          <div className="feature">
            <Settings size={16} />
            <span>Auto</span>
          </div>
          <div className="feature">
            <Users size={16} />
            <span>4 Seats</span>
          </div>
          <div className="feature">
            <Fuel size={16} />
            <span>{vehicle_type}</span>
          </div>
        </div>
        
        <div className="vehicle-actions">
          <Link to={`/book/${vehicle_id}`} className="full-width">
            <Button 
              variant="primary" 
              className="full-width" 
              disabled={!isAvailable}
            >
              {isAvailable ? 'Book Now' : 'Not Available'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
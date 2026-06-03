import React from 'react';
import { Link } from 'react-router-dom';
import { Fuel, Settings, Users } from 'lucide-react';
import Button from '../Button';
import { getVehicleImage } from '../../utils/imageMapper';
import './VehicleCard.css';

const VehicleCard = ({ vehicle }) => {
  const { vehicle_id, brand, model, year, vehicle_type, rent_per_day, status, image, available_from_date } = vehicle;
  
  const isAvailable = status === 'Available';

  const getStatusClass = (currentStatus) => {
    if (currentStatus === 'Available') return 'status-available';
    if (currentStatus === 'Maintenance') return 'status-maintenance';
    return 'status-rented';
  };

  // Use the reliable image mapper instead of broken source.unsplash API
  const imageUrl = getVehicleImage(brand, vehicle_type, image);

  const getButtonText = () => {
    if (isAvailable) return 'Book Now';
    if (status === 'Maintenance') return 'In Maintenance';
    if (available_from_date) {
      const date = new Date(available_from_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      return `Available ${date}`;
    }
    return 'Not Available';
  };

  return (
    <div className="vehicle-card glass-panel">
      <div className="vehicle-image-container">
        <img src={imageUrl} alt={`${brand} ${model}`} className="vehicle-image" />
        <div className={`status-badge ${getStatusClass(status)}`}>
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
          {isAvailable ? (
            <Link to={`/book/${vehicle_id}`} className="full-width">
              <Button 
                variant="primary" 
                className="full-width" 
              >
                Book Now
              </Button>
            </Link>
          ) : (
            <Button 
              variant="secondary" 
              className="full-width" 
              disabled={true}
              style={{opacity: 0.7}}
            >
              {getButtonText()}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
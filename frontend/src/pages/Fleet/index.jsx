import React, { useEffect, useState } from 'react';
import VehicleCard from '../../components/VehicleCard';
import { getVehicles } from '../../services/api';

const Fleet = () => {
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    getVehicles().then(data => {
      // Sort vehicles: Available first, then others
      const sorted = [...data].sort((a, b) => {
        if (a.status === 'Available' && b.status !== 'Available') return -1;
        if (a.status !== 'Available' && b.status === 'Available') return 1;
        return 0; // maintain relative order for others
      });
      setVehicles(sorted);
    });
  }, []);

  return (
    <div className="page-container container" style={{ paddingTop: '40px' }}>
      <div className="section-header">
        <h1 className="section-title">Our Complete Fleet</h1>
      </div>
      
      <div className="vehicle-grid">
        {vehicles.map(vehicle => (
          <VehicleCard key={vehicle.vehicle_id} vehicle={vehicle} />
        ))}
      </div>
    </div>
  );
};

export default Fleet;
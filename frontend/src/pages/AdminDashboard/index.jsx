import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { getVehicles, addVehicle, updateVehicleStatus, deleteVehicle } from '../../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New vehicle form state
  const [newVehicle, setNewVehicle] = useState({
    brand: '',
    model: '',
    year: '',
    registration_no: '',
    vehicle_type: '',
    rent_per_day: ''
  });

  useEffect(() => {
    // Check auth
    if (!localStorage.getItem('admin_id')) {
      navigate('/admin');
      return;
    }
    fetchVehicles();
  }, [navigate]);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const data = await getVehicles();
      setVehicles(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_id');
    navigate('/admin');
  };

  const handleStatusChange = async (vehicleId, newStatus) => {
    try {
      await updateVehicleStatus(vehicleId, newStatus);
      fetchVehicles(); // Refresh list
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle? This action cannot be undone.')) {
      try {
        await deleteVehicle(vehicleId);
        alert('Vehicle deleted successfully');
        fetchVehicles(); // Refresh list
      } catch (err) {
        alert(err.message || 'Failed to delete vehicle');
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewVehicle(prev => ({ ...prev, [name]: value }));
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      await addVehicle(newVehicle);
      setShowAddModal(false);
      setNewVehicle({ brand: '', model: '', year: '', registration_no: '', vehicle_type: '', rent_per_day: '' });
      fetchVehicles(); // Refresh list
    } catch (err) {
      alert('Failed to add vehicle. Please check if registration number is unique.');
    }
  };

  if (loading) return <div className="container" style={{paddingTop: '100px'}}>Loading dashboard...</div>;

  return (
    <div className="admin-dashboard container">
      <div className="dashboard-header">
        <h1 className="section-title">Admin Dashboard</h1>
        <div className="header-actions">
          <Button variant="primary" onClick={() => setShowAddModal(true)}>+ Add New Vehicle</Button>
          <Button variant="secondary" onClick={handleLogout}>Logout</Button>
        </div>
      </div>

      <div className="vehicles-list-container glass-panel">
        <h2>Fleet Management</h2>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Brand & Model</th>
                <th>Registration</th>
                <th>Type</th>
                <th>Rate/Day</th>
                <th></th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map(vehicle => (
                <tr key={vehicle.vehicle_id}>
                  <td>{vehicle.vehicle_id}</td>
                  <td>{vehicle.brand} {vehicle.model} ({vehicle.year})</td>
                  <td>{vehicle.registration_no}</td>
                  <td>{vehicle.vehicle_type}</td>
                  <td>${vehicle.rent_per_day}</td>
                  <td>
                    <span className={`status-badge status-${(vehicle.status && vehicle.status.trim() ? vehicle.status : 'Available').toLowerCase().trim()}`}>
                      {vehicle.status && vehicle.status.trim() ? vehicle.status : 'Available'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {(!vehicle.status || vehicle.status.trim() === '' || vehicle.status === 'Available') && (
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleStatusChange(vehicle.vehicle_id, 'Maintenance')}
                        >
                          Set Maintenance
                        </Button>
                      )}
                      {vehicle.status === 'Maintenance' && (
                        <Button 
                          variant="primary" 
                          size="sm" 
                          onClick={() => handleStatusChange(vehicle.vehicle_id, 'Available')}
                        >
                          Set Available
                        </Button>
                      )}
                      {vehicle.status === 'Rented' && (
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Currently Rented</span>
                      )}
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={() => handleDeleteVehicle(vehicle.vehicle_id)}
                        style={{ background: 'rgba(231, 76, 60, 0.1)', color: '#e74c3c', borderColor: 'transparent' }}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <h2>Add New Vehicle</h2>
            <form onSubmit={handleAddVehicle} className="add-vehicle-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Brand</label>
                  <input type="text" name="brand" value={newVehicle.brand} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <input type="text" name="model" value={newVehicle.model} onChange={handleInputChange} required />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Year</label>
                  <input type="number" name="year" value={newVehicle.year} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Registration No.</label>
                  <input type="text" name="registration_no" value={newVehicle.registration_no} onChange={handleInputChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Vehicle Type</label>
                  <select name="vehicle_type" value={newVehicle.vehicle_type} onChange={handleInputChange} required>
                    <option value="">Select Type</option>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Luxury SUV">Luxury SUV</option>
                    <option value="Electric">Electric</option>
                    <option value="Hatchback">Hatchback</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Rent Per Day ($)</label>
                  <input type="number" step="0.01" name="rent_per_day" value={newVehicle.rent_per_day} onChange={handleInputChange} required />
                </div>
              </div>

              <div className="modal-actions">
                <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Save Vehicle</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
import React, { useState, useEffect } from "react";
import API from "../../services/api"; 
import Navbar from "../../pages/admindashboard/Navbar"; 
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/Airlines.css";

const Airlines = () => {
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  
  // State keys match your Java Entity (airlineId, airlineName, etc.)
  const [formData, setFormData] = useState({
    airlineId: null,
    airlineName: "",
    airlineEmail: "",
    airlineContact: "",
    airlineInfo: ""
  });

  // 1. Fetch data from backend
  const fetchAirlines = async () => {
    setLoading(true);
    try {
      const res = await API.get("/Admin/getAll");
      setAirlines(res.data);
    } catch (err) {
      console.error("Error fetching airlines:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAirlines();
  }, []);

  // 2. Open Modal for Edit (Populates fields with existing data)
  const openEditModal = (airline) => {
    setEditMode(true);
    setFormData({
      airlineId: airline.airlineId,
      airlineName: airline.airlineName,
      airlineEmail: airline.airlineEmail,
      airlineContact: airline.airlineContact,
      airlineInfo: airline.airlineInfo
    });
    setShowModal(true);
  };

  // 3. Reset Form and Close Modal
  const resetForm = () => {
    setFormData({ 
      airlineId: null, 
      airlineName: "", 
      airlineEmail: "", 
      airlineContact: "", 
      airlineInfo: "" 
    });
    setShowModal(false);
    setEditMode(false);
  };

  // 4. Submit Add or Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        // Matches your Controller: @PutMapping("/airlines/{id}")
        await API.put(`/Admin/airlines/${formData.airlineId}`, formData);
        alert("Airline updated successfully!");
      } else {
        // Matches your Controller: @PostMapping("/add-airline")
        await API.post("/Admin/add-airline", formData);
        alert("Airline added successfully!");
      }
      resetForm();
      fetchAirlines();
    } catch (err) {
      console.error("Submit Error:", err);
      alert("Operation failed. Check backend connectivity.");
    }
  };

  return (
    <div className="admin-page-wrapper">
      <Navbar />

      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold header-title mb-0">Airline Inventory</h2>
            <p className="text-muted small">Manage fleet and contact details</p>
          </div>
          <button className="btn-add-new" onClick={() => { setEditMode(false); setShowModal(true); }}>
            + Add New Airline
          </button>
        </div>

        {/* DATA TABLE */}
        <div className="airline-card-table shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Airline Name</th>
                  <th>Email Address</th>
                  <th>Contact No</th>
                  <th>Information</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="6" className="text-center p-5"><div className="spinner-border text-primary"></div></td></tr>
                ) : airlines && airlines.length > 0 ? (
                  airlines.map((air) => (
                    <tr key={air.airlineId}> 
                      <td><span className="id-badge">{air.airlineId}</span></td>
                      <td className="fw-bold text-dark">{air.airlineName}</td>
                      <td className="text-dark">{air.airlineEmail}</td>
                      <td className="text-dark">{air.airlineContact}</td>
                      <td className="info-cell text-dark" title={air.airlineInfo}>
                        {air.airlineInfo}
                      </td>
                      <td className="text-center">
                        <button className="btn-edit-table" onClick={() => openEditModal(air)}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="6" className="text-center p-5 text-dark">No Airlines found in database.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ADD/EDIT MODAL */}
      {showModal && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">
            <div className="modal-header-blue">
              <h4 className="m-0">{editMode ? "Modify Airline" : "Register New Airline"}</h4>
              <button className="close-x" onClick={resetForm}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-4">
              <div className="row">
                <div className="col-12 mb-3">
                  <label className="form-label fw-600 text-dark">Airline Name</label>
                  <input 
                    type="text" className="form-control" required 
                    value={formData.airlineName} 
                    onChange={(e) => setFormData({...formData, airlineName: e.target.value})} 
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-600 text-dark">Contact Email</label>
                  <input 
                    type="email" className="form-control" required 
                    value={formData.airlineEmail} 
                    onChange={(e) => setFormData({...formData, airlineEmail: e.target.value})} 
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-600 text-dark">Contact Number</label>
                  <input 
                    type="text" className="form-control" required 
                    value={formData.airlineContact} 
                    onChange={(e) => setFormData({...formData, airlineContact: e.target.value})} 
                  />
                </div>
                <div className="col-12 mb-4">
                  <label className="form-label fw-600 text-dark">Airline Description</label>
                  <textarea 
                    className="form-control" rows="3" 
                    value={formData.airlineInfo} 
                    onChange={(e) => setFormData({...formData, airlineInfo: e.target.value})}
                  ></textarea>
                </div>
              </div>
              <button type="submit" className="btn btn-primary-submit w-100 shadow-sm">
                {editMode ? "Update Airline Details" : "Save Airline to Registry"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Airlines;
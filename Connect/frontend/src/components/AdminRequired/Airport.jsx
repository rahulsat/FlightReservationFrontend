import React, { useState, useEffect } from "react";
import API from "../../services/api"; 
import Navbar from "../../pages/admindashboard/Navbar"; 
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/Airport.css"; // We will create this next

const Airports = () => {
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  
  // State keys match your Java Entity exactly
  const [formData, setFormData] = useState({
    airportId: null,
    airportName: "",
    airportCode: "",
    city: "",
    country: ""
  });

  // 1. Fetch data from backend: @GetMapping("/AllAirports")
  const fetchAirports = async () => {
    setLoading(true);
    try {
      const res = await API.get("/Admin/AllAirports");
      setAirports(res.data);
    } catch (err) {
      console.error("Error fetching airports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAirports();
  }, []);

  // 2. Open Modal for Edit
  const openEditModal = (airport) => {
    setEditMode(true);
    setFormData({
      airportId: airport.airportId,
      airportName: airport.airportName,
      airportCode: airport.airportCode,
      city: airport.city,
      country: airport.country
    });
    setShowModal(true);
  };

  // 3. Reset Form and Close Modal
  const resetForm = () => {
    setFormData({ 
      airportId: null, 
      airportName: "", 
      airportCode: "", 
      city: "", 
      country: "" 
    });
    setShowModal(false);
    setEditMode(false);
  };

  // 4. Submit Add or Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        // Matches your Controller: @PutMapping("/updateAirport/{id}")
        await API.put(`/Admin/updateAirport/${formData.airportId}`, formData);
        alert("Airport updated successfully!");
      } else {
        // Matches your Controller: @PostMapping("/add-airport")
        await API.post("/Admin/add-airport", formData);
        alert("Airport added successfully!");
      }
      resetForm();
      fetchAirports();
    } catch (err) {
      console.error("Submit Error:", err);
      alert("Operation failed. Ensure Airport Code is unique.");
    }
  };

  return (
    <div className="admin-page-wrapper">
      <Navbar />

      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold header-title mb-0">Airport Registry</h2>
            <p className="text-muted small">Manage global airport nodes and codes</p>
          </div>
          <button className="btn-add-new" onClick={() => { setEditMode(false); setShowModal(true); }}>
            + Add New Airport
          </button>
        </div>

        {/* DATA TABLE */}
        <div className="airport-card-table shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Code</th>
                  <th>Airport Name</th>
                  <th>City</th>
                  <th>Country</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="6" className="text-center p-5"><div className="spinner-border text-primary"></div></td></tr>
                ) : airports && airports.length > 0 ? (
                  airports.map((ap) => (
                    <tr key={ap.airportId}> 
                      <td><span className="id-badge">{ap.airportId}</span></td>
                      <td><span className="code-tag">{ap.airportCode}</span></td>
                      <td className="fw-bold text-dark">{ap.airportName}</td>
                      <td className="text-dark">{ap.city}</td>
                      <td className="text-dark">{ap.country}</td>
                      <td className="text-center">
                        <button className="btn-edit-table" onClick={() => openEditModal(ap)}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="6" className="text-center p-5 text-dark">No Airports found in database.</td></tr>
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
              <h4 className="m-0">{editMode ? "Modify Airport" : "Register New Airport"}</h4>
              <button className="close-x" onClick={resetForm}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-4">
              <div className="row">
                <div className="col-md-8 mb-3">
                  <label className="form-label fw-600 text-dark">Airport Name</label>
                  <input 
                    type="text" className="form-control" required 
                    value={formData.airportName} 
                    onChange={(e) => setFormData({...formData, airportName: e.target.value})} 
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label fw-600 text-dark">Airport Code</label>
                  <input 
                    type="text" className="form-control" required placeholder="e.g. HYD"
                    value={formData.airportCode} 
                    onChange={(e) => setFormData({...formData, airportCode: e.target.value})} 
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-600 text-dark">City</label>
                  <input 
                    type="text" className="form-control" required 
                    value={formData.city} 
                    onChange={(e) => setFormData({...formData, city: e.target.value})} 
                  />
                </div>
                <div className="col-md-6 mb-4">
                  <label className="form-label fw-600 text-dark">Country</label>
                  <input 
                    type="text" className="form-control" required 
                    value={formData.country} 
                    onChange={(e) => setFormData({...formData, country: e.target.value})} 
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary-submit w-100 shadow-sm">
                {editMode ? "Update Airport Details" : "Save Airport to Registry"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Airports;
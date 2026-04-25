import React, { useState, useEffect } from "react";
import Navbar from "./Navbar";
import API from "../../services/api";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/Dashboard.css";

const Admindashboard = () => {
  const [stats, setStats] = useState({ airports: 0, airlines: 0, flights: 0, trips: 0, revenue: 0 });
  const [flights, setFlights] = useState([]);
  const [airports, setAirports] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [expandedFlight, setExpandedFlight] = useState(null); 
  const [showTripModal, setShowTripModal] = useState(false);
  const [showFlightModal, setShowFlightModal] = useState(false); // New Modal State
  const [selectedFlight, setSelectedFlight] = useState(null);

  // Form State for New Flight
  const [flightForm, setFlightForm] = useState({
    flightNumber: "",
    airline: { airlineId: "" },
    sourceAirport: { airportId: "" },
    destinationAirport: { airportId: "" }
  });

  // Form State for New Trip
  const [tripForm, setTripForm] = useState({
    sourceAirport: { airportId: "" },
    destinationAirport: { airportId: "" },
    departureTime: "",
    arrivalTime: "",
    tripNumber: ""
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [ap, al, fl, tr] = await Promise.all([
        API.get("/Admin/AllAirports"),
        API.get("/Admin/getAll"),
        API.get("/Admin/getAllFlights"),
        API.get("/Admin/trips")
      ]);
      setStats({
        airports: ap.data.length,
        airlines: al.data.length,
        flights: fl.data.length,
        trips: tr.data.length,
        revenue: 95000
      });
      setAirports(ap.data);
      setAirlines(al.data);
      setFlights(fl.data);
      setTrips(tr.data);
    } catch (err) {
      console.error("Dashboard Load Error", err);
    } finally {
      setLoading(false);
    }
  };

  // --- SAVE NEW FLIGHT ---
  const handleSaveFlight = async (e) => {
    e.preventDefault();
    try {
      await API.post("/Admin/AddFlights", flightForm);
      alert("New Flight Registered!");
      setShowFlightModal(false);
      setFlightForm({ flightNumber: "", airline: { airlineId: "" }, sourceAirport: { airportId: "" }, destinationAirport: { airportId: "" } });
      loadDashboard();
    } catch (err) {
      alert("Error adding flight. Check if Flight Number is unique.");
    }
  };

  // --- SAVE NEW TRIP (With Validation) ---
  const handleSaveTrip = async (e) => {
    e.preventDefault();
    const flightTrips = trips.filter(t => t.flight.flightId === selectedFlight.flightId);
    
    // Logic: Arrival > Departure
    if (tripForm.departureTime >= tripForm.arrivalTime) {
        alert("Error: Arrival time must be after Departure time.");
        return;
    }

    try {
      const payload = {
        ...tripForm,
        flight: { flightId: selectedFlight.flightId },
        departureTime: tripForm.departureTime + ":00",
        arrivalTime: tripForm.arrivalTime + ":00"
      };
      await API.post("/Admin/trips", payload);
      alert("Trip added to schedule!");
      setShowTripModal(false);
      loadDashboard();
    } catch (err) {
      alert("Failed to save trip.");
    }
  };

  return (
    <div className="admin-page-wrapper">
      <Navbar />
      <div className="container py-4">
        
        {/* 1. SQUARE STATS */}
        <div className="row g-3 mb-5 text-center">
          <div className="col"><div className="stat-square sky"><h5>Airports</h5><p>{stats.airports}</p></div></div>
          <div className="col"><div className="stat-square blue"><h5>Airlines</h5><p>{stats.airlines}</p></div></div>
          <div className="col"><div className="stat-square navy"><h5>Flights</h5><p>{stats.flights}</p></div></div>
          <div className="col"><div className="stat-square orange"><h5>Total Trips</h5><p>{stats.trips}</p></div></div>
          <div className="col"><div className="stat-square green"><h5>Revenue</h5><p>₹{stats.revenue}</p></div></div>
        </div>

        {/* 2. TABLE HEADER WITH ADD FLIGHT BUTTON */}
        <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="fw-bold text-dark m-0">Flight & Trip Control</h3>
            <button className="btn btn-primary fw-bold px-4" onClick={() => setShowFlightModal(true)}>
                + Register New Flight
            </button>
        </div>

        {/* 3. FLIGHT TABLE */}
        <div className="card-table shadow-sm">
          <table className="table align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th>Flight No</th>
                <th>Airline</th>
                <th>Base Station</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" className="text-center p-5">Loading Data...</td></tr>
              ) : flights.map(f => (
                <React.Fragment key={f.flightId}>
                  <tr>
                    <td className="fw-bold text-primary">{f.flightNumber}</td>
                    <td>{f.airline?.airlineName}</td>
                    <td>{f.sourceAirport?.airportCode}</td>
                    <td className="text-center">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => setExpandedFlight(expandedFlight === f.flightId ? null : f.flightId)}>
                        {expandedFlight === f.flightId ? "Hide Trips" : "View Schedule"}
                      </button>
                      <button className="btn btn-sm btn-success" onClick={() => { setSelectedFlight(f); setShowTripModal(true); }}>
                        + Add Trip
                      </button>
                    </td>
                  </tr>

                  {/* NESTED TRIPS */}
                  {expandedFlight === f.flightId && (
                    <tr className="bg-light">
                      <td colSpan="4" className="p-0">
                        <div className="trip-container p-4">
                          <h6 className="fw-bold text-secondary mb-3">Timeline Schedule for {f.flightNumber}</h6>
                          <div className="table-responsive bg-white rounded shadow-sm">
                            <table className="table table-sm mb-0">
                              <thead className="table-dark">
                                <tr>
                                  <th>Trip #</th>
                                  <th>Route</th>
                                  <th>Departure</th>
                                  <th>Arrival</th>
                                </tr>
                              </thead>
                              <tbody>
                                {trips.filter(t => t.flight.flightId === f.flightId).length > 0 ? (
                                  trips.filter(t => t.flight.flightId === f.flightId).map(t => (
                                    <tr key={t.tripId}>
                                      <td>{t.tripNumber}</td>
                                      <td className="fw-bold">{t.sourceAirport?.airportCode} → {t.destinationAirport?.airportCode}</td>
                                      <td>{t.departureTime}</td>
                                      <td>{t.arrivalTime}</td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr><td colSpan="4" className="text-center p-3">No trips assigned yet.</td></tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- ADD FLIGHT MODAL --- */}
      {showFlightModal && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">
            <div className="modal-header-blue">
              <h5 className="m-0">Register New Flight</h5>
              <button className="close-x" onClick={() => setShowFlightModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveFlight} className="p-4">
              <div className="mb-3">
                <label className="small fw-bold">Flight Number</label>
                <input type="text" className="form-control" placeholder="e.g. AI-202" required 
                    onChange={e => setFlightForm({...flightForm, flightNumber: e.target.value})} />
              </div>
              <div className="mb-3">
                <label className="small fw-bold">Select Airline</label>
                <select className="form-select" required onChange={e => setFlightForm({...flightForm, airline: {airlineId: e.target.value}})}>
                    <option value="">Choose...</option>
                    {airlines.map(a => <option key={a.airlineId} value={a.airlineId}>{a.airlineName}</option>)}
                </select>
              </div>
              <div className="row g-2">
                  <div className="col-6">
                      <label className="small fw-bold">Base Source</label>
                      <select className="form-select" required onChange={e => setFlightForm({...flightForm, sourceAirport: {airportId: e.target.value}})}>
                          <option value="">Select...</option>
                          {airports.map(p => <option key={p.airportId} value={p.airportId}>{p.airportCode}</option>)}
                      </select>
                  </div>
                  <div className="col-6">
                      <label className="small fw-bold">Base Destination</label>
                      <select className="form-select" required onChange={e => setFlightForm({...flightForm, destinationAirport: {airportId: e.target.value}})}>
                          <option value="">Select...</option>
                          {airports.map(p => <option key={p.airportId} value={p.airportId}>{p.airportCode}</option>)}
                      </select>
                  </div>
              </div>
              <button type="submit" className="btn btn-primary-submit w-100 mt-4">Save Flight</button>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD TRIP MODAL --- */}
      {showTripModal && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">
            <div className="modal-header-blue">
              <h5 className="m-0">Add Trip to {selectedFlight?.flightNumber}</h5>
              <button className="close-x" onClick={() => setShowTripModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveTrip} className="p-4">
              <div className="row g-3">
                <div className="col-6">
                  <label className="small fw-bold">From</label>
                  <select className="form-select" required onChange={e => setTripForm({...tripForm, sourceAirport: {airportId: e.target.value}})}>
                    <option value="">Select...</option>
                    {airports.map(a => <option key={a.airportId} value={a.airportId}>{a.airportCode}</option>)}
                  </select>
                </div>
                <div className="col-6">
                  <label className="small fw-bold">To</label>
                  <select className="form-select" required onChange={e => setTripForm({...tripForm, destinationAirport: {airportId: e.target.value}})}>
                    <option value="">Select...</option>
                    {airports.map(a => <option key={a.airportId} value={a.airportId}>{a.airportCode}</option>)}
                  </select>
                </div>
                <div className="col-6">
                  <label className="small fw-bold">Departure</label>
                  <input type="time" className="form-control" required onChange={e => setTripForm({...tripForm, departureTime: e.target.value})} />
                </div>
                <div className="col-6">
                  <label className="small fw-bold">Arrival</label>
                  <input type="time" className="form-control" required onChange={e => setTripForm({...tripForm, arrivalTime: e.target.value})} />
                </div>
                <div className="col-12">
                  <input type="number" className="form-control" placeholder="Trip No (1, 2...)" required onChange={e => setTripForm({...tripForm, tripNumber: e.target.value})} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary-submit w-100 mt-4">Save Trip</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admindashboard;
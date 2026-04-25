import React, { useState, useEffect } from "react";
import Navbar from "./Navbar";
import API from "../../services/api"; 
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/userdashboard.css";

function UserDashboard() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [flights, setFlights] = useState([]);
  const [airports, setAirports] = useState([]); 
  const [selectedFlightTrips, setSelectedFlightTrips] = useState([]);
  const [showSchedule, setShowSchedule] = useState(false);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(true);

  // 1. Fetch Airports for Dropdowns on Load
  useEffect(() => {
    const fetchAirports = async () => {
      try {
        const response = await API.get("/Admin/AllAirports");
        setAirports(response.data);
      } catch (error) {
        console.error("Error fetching airports:", error);
      }
    };
    fetchAirports();
  }, []);

  const swapCities = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  // 2. Search Flights + Fetch Timings + Sort by Time
  const handleSearch = async () => {
    if (!source || !destination || !travelDate) {
      alert("Please select Source, Destination, and Travel Date");
      return;
    }

    setLoading(true);
    try {
      // Fetch flights matching the route
      const flightResponse = await API.get("/Admin/search", {
        params: { source, destination },
      });

      // Fetch all trips to map timings to these flights
      const tripResponse = await API.get("/Admin/trips");
      const allTrips = tripResponse.data;

      // Map trips to flights and sort by earliest departure
      const combinedData = flightResponse.data.map((flight) => {
        const flightTrips = allTrips
          .filter((t) => t.flight.flightId === flight.flightId)
          .sort((a, b) => a.departureTime.localeCompare(b.departureTime));

        return { ...flight, trips: flightTrips };
      });

      // ✅ Final Sort: Earliest Departure First
      combinedData.sort((a, b) => {
        const timeA = a.trips[0]?.departureTime || "99:99";
        const timeB = b.trips[0]?.departureTime || "99:99";
        return timeA.localeCompare(timeB);
      });

      setFlights(combinedData);
      setSearched(true);
      setIsEditing(false);
    } catch (error) {
      console.error("Error fetching flights:", error);
      alert("No flights found for this route.");
    } finally {
      setLoading(false);
    }
  };

  const viewSchedule = (flight) => {
    setSelectedFlightTrips(flight.trips || []);
    setShowSchedule(true);
  };

  return (
    <div className="dashboard-wrapper">
      <Navbar />

      <div className="search-container">
        <div className="search-card">
          
          {isEditing ? (
            <div className="search-form-grid">
              <div className="location-inputs">
                <div className="input-group">
                  <label className="text-dark fw-bold">From</label>
                  <select 
                    className="form-select-custom"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                  >
                    <option value="">Select Origin</option>
                    {airports.map(ap => (
                      <option key={ap.airportId} value={ap.airportCode}>{ap.city} ({ap.airportCode})</option>
                    ))}
                  </select>
                </div>

                <button className="swap-btn" onClick={swapCities} title="Swap Cities">
                  <span className="swap-icon">⇌</span>
                </button>

                <div className="input-group">
                  <label className="text-dark fw-bold">To</label>
                  <select 
                    className="form-select-custom"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  >
                    <option value="">Select Destination</option>
                    {airports.map(ap => (
                      <option key={ap.airportId} value={ap.airportCode}>{ap.city} ({ap.airportCode})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="date-input-row">
                <div className="input-group">
                  <label className="text-dark fw-bold">Travel Date</label>
                  <input
                    type="date"
                    className="date-picker form-control"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>

              <button className="search-btn" onClick={handleSearch} disabled={loading}>
                {loading ? "Searching..." : "Search Flights"}
              </button>
            </div>
          ) : (
            <div className="search-summary-bar">
              <div className="summary-content">
                <div className="summary-block">
                  <span className="summary-value">{source}</span>
                </div>
                <div className="summary-arrow">→</div>
                <div className="summary-block">
                  <span className="summary-value">{destination}</span>
                </div>
                <div className="summary-divider">|</div>
                <div className="summary-block">
                  <span className="summary-value">{travelDate}</span>
                </div>
              </div>
              <button className="modify-btn" onClick={() => setIsEditing(true)}>
                Modify Search
              </button>
            </div>
          )}

          {searched && !isEditing && (
            <div className="results-area mt-4">
              <div className="results-header d-flex justify-content-between align-items-center mb-4">
                <h3 className="fw-bold">Available Flight Options</h3>
                <span className="badge bg-primary px-3 py-2">{flights.length} Flights Found</span>
              </div>

              {flights.length > 0 ? (
                flights.map((f) => {
                  const firstTrip = f.trips[0];
                  const lastTrip = f.trips[f.trips.length - 1];

                  return (
                    <div key={f.flightId} className="flight-strip shadow-sm mb-3">
                      <div className="airline-col">
                        <div className="airline-logo-box">
                          {f.airline.airlineName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="bold-text m-0">{f.airline.airlineName}</p>
                          <p className="sub-text m-0">{f.flightNumber}</p>
                        </div>
                      </div>
                      
                      {/* ✅ TIMINGS DISPLAYED IN ROUTE SECTION */}
                      <div className="route-col d-flex align-items-center justify-content-center gap-4">
                         <div className="text-center">
                            <p className="time-display m-0">{firstTrip ? firstTrip.departureTime.substring(0, 5) : "--:--"}</p>
                            <p className="city-code m-0">{f.sourceAirport.airportCode}</p>
                            <p className="sub-text m-0">{f.sourceAirport.city}</p>
                         </div>
                         <div className="duration-line flex-grow-1 text-center">
                            <span className="plane-icon">✈</span>
                            <div className="line"></div>
                            <span className="non-stop-label">{f.trips.length > 1 ? `${f.trips.length} Legs` : "Non-stop"}</span>
                         </div>
                         <div className="text-center">
                            <p className="time-display m-0">{lastTrip ? lastTrip.arrivalTime.substring(0, 5) : "--:--"}</p>
                            <p className="city-code m-0">{f.destinationAirport.airportCode}</p>
                            <p className="sub-text m-0">{f.destinationAirport.city}</p>
                         </div>
                      </div>

                      <div className="price-col text-end">
                        <p className="price m-0">₹ 3,500</p>
                        <div className="d-flex flex-column gap-1">
                          <button className="btn btn-link btn-sm text-decoration-none" onClick={() => viewSchedule(f)}>View Schedule</button>
                          <button className="book-now-btn">Book Now</button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="no-flights-box text-center p-5">
                  <h4>No flights found for this route.</h4>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SCHEDULE MODAL */}
      {showSchedule && (
        <div className="custom-modal-overlay">
          <div className="custom-modal p-0 overflow-hidden">
            <div className="modal-header-blue p-3 d-flex justify-content-between align-items-center">
              <h5 className="m-0 text-white">Flight Journey Timeline</h5>
              <button className="close-x" onClick={() => setShowSchedule(false)}>✕</button>
            </div>
            <div className="p-4 bg-white">
              {selectedFlightTrips.length > 0 ? (
                <div className="timeline-list">
                  {selectedFlightTrips.map((t, idx) => (
                    <div key={t.tripId} className="timeline-item d-flex justify-content-between border-bottom py-3">
                      <div>
                        <span className="badge bg-secondary me-2">Leg {idx + 1}</span>
                        <span className="fw-bold">{t.sourceAirport?.airportCode} → {t.destinationAirport?.airportCode}</span>
                      </div>
                      <div className="text-end">
                        <div className="fw-bold text-primary">{t.departureTime.substring(0, 5)} - {t.arrivalTime.substring(0, 5)}</div>
                        <small className="text-muted">{t.sourceAirport?.city}</small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-4">Direct Flight Schedule.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
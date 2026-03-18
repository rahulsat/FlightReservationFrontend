import React, { useState } from "react";
import Navbar from "./Navbar";
import API from "../../services/api"; // Ensure this points to your axios instance
import "./styles/userdashboard.css";

function UserDashboard() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [flights, setFlights] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(true); // Tracks if the form is open or summarized

  const swapCities = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  // ✅ FORMAT DATE FIX
  const formatDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`; // yyyy-MM-dd
  };

  const handleSearch = async () => {
    if (!source || !destination) {
      alert("Please enter both Source and Destination cities");
      return;
    }
    const selectedDate = new Date(travelDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to compare only dates

    if (!travelDate) {
      alert("Please select a travel date");
      return;
    }

    if (selectedDate < today) {
      alert("You cannot select a date in the past!");
      return;
    }

    setLoading(true);

    try {
      const formattedDate = formatDate(travelDate); // ✅ use formatted date

      console.log("Sending:", source, destination, formattedDate);

      const response = await API.get("/Admin/search", {
        params: {
          source: source,
          destination: destination,
          // date: formattedDate, // Uncomment if backend requires date
        },
      });

      console.log("Response:", response.data);

      setFlights(response.data);
      setSearched(true);
      setIsEditing(false); // ✅ Collapse the search bar into one line
    } catch (error) {
      console.error("Error fetching flights:", error);
      alert("Failed to fetch flights. Check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleModify = () => {
    setIsEditing(true); // ✅ Show the input form again
  };

  return (
    <div className="dashboard-wrapper">
      <Navbar />

      <div className="search-container">
        <div className="search-card">
          
          {/* --- SEARCH HEADER / FORM SECTION --- */}
          {isEditing ? (
            <div className="search-form-grid">
              <div className="location-inputs">
                <div className="input-group">
                  <label>Source</label>
                  <input
                    type="text"
                    placeholder="Enter departure city"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                  />
                </div>

                <button className="swap-btn" onClick={swapCities} title="Swap Cities">
                  <span className="swap-icon">⇌</span>
                </button>

                <div className="input-group">
                  <label>Destination</label>
                  <input
                    type="text"
                    placeholder="Enter destination city"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  />
                </div>
              </div>

              <div className="date-input-row">
                <div className="input-group">
                  <label>Travel Date</label>
                  <input
                    type="date"
                    className="date-picker"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                  />
                </div>
              </div>

              <button className="search-btn" onClick={handleSearch} disabled={loading}>
                {loading ? "Searching..." : "Search Flights"}
              </button>
            </div>
          ) : (
            /* --- ONE LINE SUMMARY BAR (Visible after Search) --- */
            <div className="search-summary-bar">
              <div className="summary-content">
                <div className="summary-block">
                  <span className="summary-label">From:</span>
                  <span className="summary-value">{source}</span>
                </div>
                <div className="summary-arrow">→</div>
                <div className="summary-block">
                  <span className="summary-label">To:</span>
                  <span className="summary-value">{destination}</span>
                </div>
                <div className="summary-divider">|</div>
                <div className="summary-block">
                  <span className="summary-label">Date:</span>
                  <span className="summary-value">{travelDate}</span>
                </div>
              </div>
              <button className="modify-btn" onClick={handleModify}>
                Modify Search
              </button>
            </div>
          )}

          {/* RESULTS SECTION - APPEARS BELOW SEARCH BAR */}
          {searched && !isEditing && (
            <div className="results-area">
              <div className="results-header">
                <h3>Flights from {source} to {destination}</h3>
                <span className="results-count">{flights.length} Available</span>
              </div>

              {flights.length > 0 ? (
                flights.map((f) => (
                  <div key={f.flightId} className="flight-strip">
                    <div className="airline-col">
                      <div className="airline-logo-box">
                        {f.airline.airlineName.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="bold-text">{f.airline.airlineName}</p>
                        <p className="sub-text">{f.flightNumber}</p>
                      </div>
                    </div>

                    <div className="route-col">
                      <div className="node">
                        <p className="time">Daily</p>
                        <p className="city-code">{f.sourceAirport.airportCode}</p>
                      </div>
                      <div className="duration-line">
                        <span className="duration">{travelDate || "Scheduled"}</span>
                        <div className="line"></div>
                        <span className="plane-icon">✈</span>
                      </div>
                      <div className="node">
                        <p className="time">Arrival</p>
                        <p className="city-code">{f.destinationAirport.airportCode}</p>
                      </div>
                    </div>

                    <div className="price-col">
                      <p className="price">₹ 3,500</p>
                      <button className="book-now-btn">Book Now</button>
                    </div>
                  </div>
                ))
              ) : (
                !loading && (
                  <div className="no-flights-box">
                    <p>No flights found for this route. Try "Bangalore" to "Mysore".</p>
                  </div>
                )
              )}
            </div>
          )}

          {/* STATS SECTION - ONLY SHOWS BEFORE FIRST SEARCH */}
          {!searched && (
            <div className="stats-section">
              <div className="stat-card">
                <span className="stat-icon">✈️</span>
                <h3>150+</h3>
                <p>Flights Available</p>
              </div>
              <div className="stat-card">
                <span className="stat-icon">😊</span>
                <h3>20M+</h3>
                <p>Happy Customers</p>
              </div>
              <div className="stat-card">
                <span className="stat-icon">🌍</span>
                <h3>120+</h3>
                <p>Airports Covered</p>
              </div>
              <div className="stat-card">
                <span className="stat-icon">🏆</span>
                <h3>15+</h3>
                <p>Airline Partners</p>
              </div>
              <div className="stat-card">
                <span className="stat-icon">💺</span>
                <h3>1M+</h3>
                <p>Seats Booked</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
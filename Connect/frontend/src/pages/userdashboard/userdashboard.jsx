import React, { useState } from "react";
import Navbar from "./Navbar";
import "./styles/userdashboard.css";

function UserDashboard() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");

  const swapCities = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  return (
    <div className="dashboard-wrapper">
      <Navbar />

      <div className="search-container">
       

        <div className="search-card">
          {/* SEARCH FORM SECTION */}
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
                <input type="date" className="date-picker" />
              </div>
            </div>
          </div>

          <button className="search-btn">Search Flights</button>

          {/* STATS SECTION */}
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
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
import React from "react";
import { NavLink } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/Navbar.css";

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg sky-navbar">
      <div className="container-fluid">

        {/* Airplane Logo */}
        <NavLink className="navbar-brand d-flex align-items-center" to="/">
          <img
            src="https://cdn-icons-png.flaticon.com/512/61/61212.png"
            alt="logo"
            className="plane-logo"
          />
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Middle Menu */}
        <div className="collapse navbar-collapse justify-content-center" id="navbarContent">
          <ul className="navbar-nav nav-links">

            <li className="nav-item">
              <NavLink className="nav-link" to="/user/dashboard">Home</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/user/flights">Flights</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/user/airports">Airports</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/user/airline">Airlines</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/user/contact">Contact Us</NavLink>
            </li>

          </ul>
        </div>

        {/* Profile */}
        <div className="profile-section">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt="profile"
            className="profile-img"
          />
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
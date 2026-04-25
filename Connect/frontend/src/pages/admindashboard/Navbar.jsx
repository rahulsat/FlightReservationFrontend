import React, { useState,  } from "react";  // eslint-disable-next-line
import { NavLink, useNavigate } from "react-router-dom";
import API from "../../services/api"; 
import "bootstrap/dist/css/bootstrap.min.css";
import "../admindashboard/styles/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [adminData, setAdminData] = useState({
    admin_id: null,
    name: "",
    email: "",
    role: "Administrator",
    phoneNumber: ""
  });

  // Fetch Admin Data when sidebar opens
  const fetchAdminProfile = async () => {
    const email = localStorage.getItem("username");
    if (!email || email === "null") return;

    setLoading(true);
    try {
      // Adjusted endpoint for Admin context
      const response = await API.get(`/admin/profile/${email}`);
      setAdminData({
        admin_id: response.data.admin_id,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role || "Administrator",
        phoneNumber: response.data.phoneNumber
      });
    } catch (err) {
      console.error("Error fetching admin profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileClick = () => {
    const nextState = !showProfile;
    setShowProfile(nextState);
    setIsEditingProfile(false);
    if (nextState) fetchAdminProfile();
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await API.patch(`/admin/update/${adminData.admin_id}`, {
        name: adminData.name,
        phoneNumber: adminData.phoneNumber
      });
      alert("Admin profile updated!");
      setIsEditingProfile(false);
    } catch (err) {
      alert("Update failed.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg sky-navbar shadow-sm">
  <div className="container-fluid">
    
    {/* Left: Logo */}
    <NavLink className="navbar-brand" to="/admin/dashboard">
      <img src="https://cdn-icons-png.flaticon.com/512/61/61212.png" alt="logo" className="plane-logo" />
    </NavLink>

    {/* Center: Links */}
    <div className="collapse navbar-collapse justify-content-center">
      <ul className="navbar-nav admin-nav-links">
        <li className="nav-item"><NavLink className="nav-link" to="/admin/dashboard">Home</NavLink></li>
        <li className="nav-item"><NavLink className="nav-link" to="/admin/airlines">Airlines</NavLink></li>
        <li className="nav-item"><NavLink className="nav-link" to="/admin/airports">Airports</NavLink></li>
        <li className="nav-item"><NavLink className="nav-link" to="/admin/transactions">Transactions</NavLink></li>
        <li className="nav-item"><NavLink className="nav-link" to="/admin/users">Users</NavLink></li>
      </ul>
    </div>

    {/* Right: Profile */}
    <div className="profile-section-trigger" onClick={handleProfileClick}>
      <img 
        src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" 
        alt="profile" 
        className="admin-avatar-img" 
      />
    </div>
    
  </div>
</nav>

      {/* Backdrop */}
      {showProfile && <div className="profile-overlay" onClick={() => setShowProfile(false)}></div>}

      {/* Premium Sidebar (500px) */}
      <div className={`profile-sidebar ${showProfile ? "open" : ""}`}>
        <div className="sidebar-header">
          <div>
            <h3>Admin Settings</h3>
            <p className="m-0 small opacity-75">Control your administrative account</p>
          </div>
          <button className="btn-close-white" onClick={() => setShowProfile(false)}>✕</button>
        </div>

        {loading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-info" role="status"></div>
            <p className="mt-3">Fetching Admin Data...</p>
          </div>
        ) : (
          <div className="sidebar-body">
            <div className="section-title"><span>🛡️</span> Security & Credentials</div>
            
            <form onSubmit={handleUpdateProfile} className="profile-form">
              <div className="form-group-custom">
                <label>System Email</label>
                <input type="text" className="form-control-custom bg-light" value={adminData.email} disabled />
              </div>

              <div className="form-group-custom">
                <label>Admin Name</label>
                <input 
                  type="text" className="form-control-custom" 
                  value={adminData.name} 
                  disabled={!isEditingProfile} 
                  onChange={(e)=>setAdminData({...adminData, name: e.target.value})} 
                />
              </div>

              <div className="form-group-custom">
                <label>Contact Number</label>
                <input 
                  type="text" className="form-control-custom" 
                  value={adminData.phoneNumber} 
                  disabled={!isEditingProfile} 
                  onChange={(e)=>setAdminData({...adminData, phoneNumber: e.target.value})} 
                />
              </div>

              <div className="form-group-custom">
                <label>Assigned Role</label>
                <input type="text" className="form-control-custom bg-light" value={adminData.role} disabled />
              </div>

              {!isEditingProfile ? (
                <button type="button" className="btn btn-edit-toggle w-100" onClick={() => setIsEditingProfile(true)}>
                  Edit Admin Info
                </button>
              ) : (
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-save-custom w-100">Update Profile</button>
                  <button type="button" className="btn btn-cancel-custom w-100" onClick={() => setIsEditingProfile(false)}>Cancel</button>
                </div>
              )}
            </form>
          </div>
        )}
        
        <div className="sidebar-footer">
          <button className="btn-logout-modern" onClick={handleLogout}>Logout Session</button>
        </div>
      </div>
    </>
  );
};

export default Navbar;
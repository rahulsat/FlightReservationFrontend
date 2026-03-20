import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API from "../../services/api"; 
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [userData, setUserData] = useState({
    user_id: null,
    name: "",
    email: "",
    phoneNumber: "",
    age: "",
    addMembers: []
  });

  const [newMember, setNewMember] = useState({ name: "", age: "", phoneNumber: "" });

  const fetchFullUserProfile = async () => {
    const email = localStorage.getItem("username");
    if (!email || email === "null") return;

    setLoading(true);
    try {
      const response = await API.get(`/user/profile/${email}`);
      setUserData({
        user_id: response.data.user_id,
        name: response.data.name,
        email: response.data.email,
        phoneNumber: response.data.phoneNumber,
        age: response.data.age,
        addMembers: response.data.addMembers || []
      });
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileClick = () => {
    const nextState = !showProfile;
    setShowProfile(nextState);
    setIsEditingProfile(false);
    if (nextState) fetchFullUserProfile();
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await API.patch(`/user/update/${userData.user_id}`, {
        name: userData.name,
        phoneNumber: userData.phoneNumber,
        age: userData.age
      });
      alert("Profile updated successfully!");
      setIsEditingProfile(false);
    } catch (err) {
      alert("Update failed.");
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/members", {
        ...newMember,
        user: { user_id: userData.user_id }
      });
      setUserData({ ...userData, addMembers: [...userData.addMembers, res.data] });
      setNewMember({ name: "", age: "", phoneNumber: "" });
      alert("Member added!");
    } catch (err) {
      alert("Error adding member");
    }
  };

  const deleteMember = async (id) => {
    if (!window.confirm("Delete this member?")) return;
    try {
      await API.delete(`/members/${id}`);
      setUserData({ ...userData, addMembers: userData.addMembers.filter(m => m.memberId !== id) });
    } catch (err) {
      alert("Delete failed.");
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
          <NavLink className="navbar-brand" to="/user/dashboard">
            <img src="https://cdn-icons-png.flaticon.com/512/61/61212.png" alt="logo" className="plane-logo" />
          </NavLink>

          <div className="collapse navbar-collapse justify-content-center">
            <ul className="navbar-nav nav-links">
              <li className="nav-item"><NavLink className="nav-link" to="/user/dashboard">Home</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/user/flights">Flights</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/user/airports">Airports</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/user/contact">Contact Us</NavLink></li>
            </ul>
          </div>

          <div className="profile-section" onClick={handleProfileClick}>
            <img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" alt="profile" className="profile-img" />
          </div>
        </div>
      </nav>

      {/* --- BACKDROP OVERLAY --- */}
      {showProfile && <div className="profile-overlay" onClick={() => setShowProfile(false)}></div>}

      {/* --- PREMIUM PROFILE SIDEBAR (500px) --- */}
      {showProfile && (
        <div className="profile-sidebar">
          <div className="sidebar-header">
            <div>
              <h3>Account Settings</h3>
              <p className="m-0 small opacity-75">Manage your profile and travelers</p>
            </div>
            <button className="btn-close-white" onClick={() => setShowProfile(false)}>✕</button>
          </div>

          {loading ? (
            <div className="text-center p-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="mt-3">Loading Profile...</p>
            </div>
          ) : (
            <div className="sidebar-body">
              <div className="section-title"><span>👤</span> Personal Details</div>
              
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-group-custom">
                  <label>Email Address</label>
                  <input type="text" className="form-control-custom bg-light" value={userData.email} disabled />
                </div>

                <div className="form-group-custom">
                  <label>Full Name</label>
                  <input 
                    type="text" className="form-control-custom" 
                    value={userData.name} 
                    disabled={!isEditingProfile} 
                    onChange={(e)=>setUserData({...userData, name: e.target.value})} 
                  />
                </div>

                <div className="row">
                  <div className="col-md-7">
                    <div className="form-group-custom">
                      <label>Phone Number</label>
                      <input 
                        type="text" className="form-control-custom" 
                        value={userData.phoneNumber} 
                        disabled={!isEditingProfile} 
                        onChange={(e)=>setUserData({...userData, phoneNumber: e.target.value})} 
                      />
                    </div>
                  </div>
                  <div className="col-md-5">
                    <div className="form-group-custom">
                      <label>Age</label>
                      <input 
                        type="number" className="form-control-custom" 
                        value={userData.age} 
                        disabled={!isEditingProfile} 
                        onChange={(e)=>setUserData({...userData, age: e.target.value})} 
                      />
                    </div>
                  </div>
                </div>

                {!isEditingProfile ? (
                  <button type="button" className="btn btn-edit-toggle w-100" onClick={() => setIsEditingProfile(true)}>
                    Edit Profile Details
                  </button>
                ) : (
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-save-custom w-100">Save Changes</button>
                    <button type="button" className="btn btn-cancel-custom w-100" onClick={() => setIsEditingProfile(false)}>Cancel</button>
                  </div>
                )}
              </form>

              <hr className="my-4" />

              <div className="section-title"><span>👨‍👩‍👧‍👦</span> Saved Members</div>
              <div className="member-container">
                {userData.addMembers.length > 0 ? userData.addMembers.map(m => (
                  <div key={m.memberId} className="member-card-modern">
                    <div className="m-info">
                      <h6>{m.name}</h6>
                      <span>Age: {m.age} | {m.phoneNumber}</span>
                    </div>
                    <button className="delete-icon-btn" onClick={() => deleteMember(m.memberId)}>🗑️</button>
                  </div>
                )) : <p className="text-muted small">No members added yet.</p>}
              </div>

              {/* Add Member Mini-Form */}
              <div className="add-member-box mt-4">
                <h6>Add New Traveler</h6>
                <div className="row g-2">
                  <div className="col-12">
                    <input type="text" className="form-control-custom mb-2" placeholder="Member Name" value={newMember.name} onChange={e=>setNewMember({...newMember, name: e.target.value})} />
                  </div>
                  <div className="col-4">
                    <input type="number" className="form-control-custom" placeholder="Age" value={newMember.age} onChange={e=>setNewMember({...newMember, age: e.target.value})} />
                  </div>
                  <div className="col-8">
                    <input type="text" className="form-control-custom" placeholder="Phone" value={newMember.phoneNumber} onChange={e=>setNewMember({...newMember, phoneNumber: e.target.value})} />
                  </div>
                </div>
                <button className="btn btn-dark w-100 mt-3" onClick={handleAddMember}>+ Add Member</button>
              </div>
            </div>
          )}
          
          <div className="sidebar-footer">
            <button className="btn-logout-modern" onClick={handleLogout}>Logout Account</button>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
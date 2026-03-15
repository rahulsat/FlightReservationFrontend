import { useState } from "react";
import { registerUser } from "../../services/authService";
import { Link } from "react-router-dom";
import "../../styles/Register.css";

function Register() {

  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    password: "",
    phoneNumber: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await registerUser(form);
      alert("User registered successfully");
    } catch (error) {
      alert("Registration failed");
    }
  };

  return (
    <div className="register-page">

      {/* FIXED PLANE IMAGE */}
     <img
          src="https://cdn.sriggle.tech/kantents/production/1/1345/06/ce100e07-fc5b-485e-8cd3-45f74d02f45f.png"
          alt="plane"
         />

      {/* LEFT SIDE CONTENT */}
     


      {/* RIGHT SIDE FORM */}
      <div className="register-right">

        <div className="register-card">

          <h3 className="register-title">
            Create Your Account
          </h3>

          <p className="register-sub">
            Start your travel journey ✈️
          </p>

          <form onSubmit={handleSubmit}>

            <div className="input-field">
              <span className="icon">👤</span>
              <input
                name="name"
                placeholder="Full Name"
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-field">
              <span className="icon">📧</span>
              <input
                type="email"
                name="email"
                placeholder="Email"
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-field">
              <span className="icon">🎂</span>
              <input
                type="number"
                name="age"
                placeholder="Age"
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-field">
              <span className="icon">📱</span>
              <input
                name="phoneNumber"
                placeholder="Phone Number"
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-field">
              <span className="icon">🔒</span>
              <input
                type="password"
                name="password"
                placeholder="Password"
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="register-btn">
              Register
            </button>

            <p className="login-link">
              Already have an account? <Link to="/login">Login</Link>
            </p>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Register;
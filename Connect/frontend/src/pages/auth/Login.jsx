import { useState } from "react";
import { loginUser } from "../../services/authService";
import { useNavigate, Link } from "react-router-dom";
import "../../styles/Login.css";

function Login() {
  // ✅ FIX 1: Use 'email' as the key to match your DB and DTO
  const [form, setForm] = useState({
    email: "", 
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Inside Login.jsx handleSubmit
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    // Even though the user types an email, we send it as 'name' 
    // to match your current LoginRequest DTO: { name: "john@gmail.com", password: "..." }
    const res = await loginUser({ name: form.email, password: form.password });
    
    const { token, role, username } = res.data;

    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("username", username); // This will now be "john@gmail.com"

    navigate(role === "ADMIN" ? "/admin/dashboard" : "/user/dashboard");
  } catch (error) {
    alert("Invalid Login");
  }
};

  return (
    <div className="login-page">
      <div className="login-left">
        <img
          src="https://cdn.sriggle.tech/kantents/production/1/1345/06/ce100e07-fc5b-485e-8cd3-45f74d02f45f.png"
          alt="plane"
        />
      </div>
      <div className="login-right">
        <div className="login-card">
          <h3 className="login-title">Flight Reservation</h3>
          <p className="login-sub">Login to continue your journey ✈️</p>
          
          <form onSubmit={handleSubmit}>
            {/* EMAIL INPUT */}
            <div className="input-field">
              <span className="icon">📧</span>
              <input
                type="email"
                name="email" // ✅ MUST MATCH STATE KEY 'email'
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            
            {/* PASSWORD INPUT */}
            <div className="input-field">
              <span className="icon">🔒</span>
              <input
                type="password"
                name="password" // ✅ MUST MATCH STATE KEY 'password'
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            
            <button type="submit" className="login-btn">
              Submit
            </button>
            <br />
            
            <p className="register-link">
              New user? <Link to="/register">Create account</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
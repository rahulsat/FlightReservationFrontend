import { useState } from "react";
import { loginUser } from "../../services/authService";
import { useNavigate, Link } from "react-router-dom";
import "../../styles/Login.css";

function Login() {

  const [form, setForm] = useState({
    name: "",
    password: "",
  });
  const navigate = useNavigate();
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await loginUser(form);
      const { token, role } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      if (role === "ADMIN") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/dashboard");
      }
    } catch {
      alert("Invalid login");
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
          <h3 className="login-title">
            Flight Reservation
          </h3>
          <p className="login-sub">
            Login to continue your journey ✈️
          </p>
          <form onSubmit={handleSubmit}>
            <div className="input-field">
              <span className="icon">👤</span>
              <input
                name="name"
                placeholder="Username"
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
            <button type="submit" className="login-btn">
              Submit
            </button><br></br>
            <p className="register-link" >
              New user? <Link to="/register">Create account</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
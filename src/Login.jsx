// frontend/src/Login.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Redirect karne ke liye

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // Error message dikhane ke liye
  const [loading, setLoading] = useState(false); // Loading state
  const navigate = useNavigate(); // Navigation hook

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); // Purana error clear karo
    setLoading(true); // Loading chalu

    if (!email || !password) {
      setError("Bhai, email aur password dono zaroori hain!");
      setLoading(false);
      return;
    }

    try {
      console.log("Logging in...", email);
      
      // Backend Login API call
      const response = await axios.post('https://backend-p5yp.onrender.com/api/login', {
        email: email,
        password: password
      }); 
      
      console.log("Login Success!", response.data);

      // --- TOKEN HANDLING (Sabse Zaroori Step) ---
      // Token aur teacher info ko browser ke localStorage mein save karenge
      localStorage.setItem('teacherToken', response.data.token);
      localStorage.setItem('teacherInfo', JSON.stringify(response.data.teacher)); // Name aur ID

      alert(response.data.message); // "Login successful bhai!"
      
      // Successful login ke baad sidha Teacher Dashboard par redirect kar do
      // (Dashboard page hum agle step mein banayenge)
      navigate('/teacher-dashboard'); 

    } catch (error) {
      console.error("Error in login:", error);
      // Agar backend se error message aaya hai toh woh dikhao
      if (error.response && error.response.data && error.response.data.message) {
        setError(error.response.data.message);
      } else {
        setError("Bhai, login fail ho gaya! Server ya network check kar.");
      }
    } finally {
      setLoading(false); // Loading band
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px", maxWidth: "400px", margin: "50px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "10px", boxShadow: "0 4px 8px rgba(0,0,0,0.1)" }}>
      <h2>Teacher Login</h2>
      
      {/* Agar error hai toh use red color mein dikhao */}
      {error && <p style={{ color: "red", fontWeight: "bold" }}>{error}</p>}

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "15px" }}>
          <input 
            type="email" 
            placeholder="Email ID (mohit@example.com)" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
            style={{ width: "90%", padding: "10px", borderRadius: "5px", border: "1px solid #ddd" }}
          />
        </div>
        <div style={{ marginBottom: "20px" }}>
          <input 
            type="password" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
            style={{ width: "90%", padding: "10px", borderRadius: "5px", border: "1px solid #ddd" }}
          />
        </div>

        <div>
          <button 
            type="submit" 
            disabled={loading} // Loading ke time button band
            style={{ padding: "10px 20px", backgroundColor: loading ? "#ccc" : "#007bff", color: "white", cursor: loading ? "not-allowed" : "pointer", fontSize: "16px", borderRadius: "5px", border: "none" }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;   
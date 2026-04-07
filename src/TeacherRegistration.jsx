import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const TeacherRegistration = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", subjectsText: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.email || !formData.password || !formData.subjectsText) {
      setError("Bhai, saari details bhar aur subjects type kar!");
      return;
    }

    // Comma se split karke array bana rahe hain, aur extra spaces hata rahe hain
    const subjectsArray = formData.subjectsText.split(',').map(sub => sub.trim()).filter(sub => sub !== "");

    if(subjectsArray.length === 0){
        setError("Kam se kam ek subject sahi se likh bhai!");
        return;
    }

    try {
      const response = await axios.post('https://backend-p5yp.onrender.com/api/register-teacher', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        subjects: subjectsArray 
      });

      alert(response.data.message); 
      navigate('/login'); // Submit hote hi login pe jayega

    } catch (error) {
      setError(error.response?.data?.message || "Registration fail ho gaya!");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px", maxWidth: "500px", margin: "50px auto", padding: "30px", border: "1px solid #ddd", borderRadius: "10px", boxShadow: "0 4px 8px rgba(0,0,0,0.1)" }}>
      <h2>Teacher Sign Up</h2>
      <p style={{ color: "#666" }}>Create an account to start taking attendance</p>
      
      {error && <p style={{ color: "red", fontWeight: "bold" }}>{error}</p>}

      <form onSubmit={handleRegister}>
        <input 
          type="text" placeholder="Full Name" required 
          value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
          style={{ width: "90%", padding: "10px", margin: "10px 0", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <input 
          type="email" placeholder="Email ID" required 
          value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
          style={{ width: "90%", padding: "10px", margin: "10px 0", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <input 
          type="password" placeholder="Password" required 
          value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
          style={{ width: "90%", padding: "10px", margin: "10px 0", borderRadius: "5px", border: "1px solid #ccc" }}
        />

        <div style={{ margin: "10px 0", textAlign: "left", width: "90%", display: "inline-block" }}>
          <label style={{ fontSize: "14px", fontWeight: "bold", color: "#333" }}>Subjects (Comma laga ke type kar):</label>
          <input 
            type="text" placeholder="e.g. Physics, Mathematics, English" required 
            value={formData.subjectsText} onChange={(e) => setFormData({...formData, subjectsText: e.target.value})}
            style={{ width: "100%", padding: "10px", marginTop: "5px", borderRadius: "5px", border: "1px solid #ccc" }}
          />
        </div>

        <button type="submit" style={{ width: "95%", padding: "12px", backgroundColor: "#4CAF50", color: "white", cursor: "pointer", borderRadius: "5px", border: "none", marginTop: "15px", fontSize: "16px", fontWeight: "bold" }}>
          Register
        </button>
      </form>

      <p style={{ marginTop: "20px" }}>Already have an account? <Link to="/login" style={{ color: "#2196F3" }}>Login Here</Link></p>
    </div>
  );
};

export default TeacherRegistration;
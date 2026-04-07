import React, { useState } from "react";
import axios from "axios";

const StudentRegistration = () => {
  const [image, setImage] = useState(null);
  const [studentData, setStudentData] = useState({ name: "", rollNo: "" });

  // File upload karke Base64 mein convert karna
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!image || !studentData.name || !studentData.rollNo) {
      alert("Bhai, saari details aur photo upload karna zaroori hai!");
      return;
    }

    try {
      console.log("Registering...", studentData.name);
      
      // YAHAN CHANGE HUA HAI: /api/register ki jagah ab /api/register-student hit hoga
      await axios.post('https://backend-p5yp.onrender.com/api/register-student', {
        ...studentData,
        image: image 
      }); 
      
      alert("Student Registered Successfully!");
      
      // Form ko clear kar do takki agla baccha add kar sake
      setImage(null); 
      setStudentData({ name: "", rollNo: "" });
      document.getElementById('fileInput').value = "";
      
    } catch (error) {
      console.error("Error saving student:", error);
      alert("Registration fail ho gaya! Backend server chalu hai na?");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "20px", maxWidth: "500px", margin: "40px auto", padding: "30px", border: "1px solid #ddd", borderRadius: "10px", boxShadow: "0 4px 8px rgba(0,0,0,0.1)" }}>
      <h2 style={{ color: "#333", marginBottom: "20px" }}>Add New Student</h2>
      
      <form onSubmit={handleRegister}>
        <div style={{ marginBottom: "15px" }}>
          <input 
            type="text" 
            placeholder="Student Full Name" 
            value={studentData.name}
            onChange={(e) => setStudentData({...studentData, name: e.target.value})}
            required 
            style={{ width: "90%", padding: "10px", borderRadius: "5px", border: "1px solid #ccc", fontSize: "16px" }}
          />
        </div>
        
        <div style={{ marginBottom: "15px" }}>
          <input 
            type="text" 
            placeholder="Roll Number (e.g., 101)" 
            value={studentData.rollNo}
            onChange={(e) => setStudentData({...studentData, rollNo: e.target.value})}
            required 
            style={{ width: "90%", padding: "10px", borderRadius: "5px", border: "1px solid #ccc", fontSize: "16px" }}
          />
        </div>

        <div style={{ margin: "20px", padding: "15px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
          <label style={{ fontWeight: "bold", display: "block", marginBottom: "10px", color: "#555" }}>Upload Clear Face Photo:</label>
          <input 
            type="file" 
            id="fileInput"
            accept="image/*" 
            onChange={handleImageUpload} 
            style={{ marginBottom: "15px" }}
          />
          <br/>
          {image && (
            <img src={image} alt="Preview" style={{ width: "250px", borderRadius: "10px", border: "3px solid #2196F3" }} />
          )}
        </div>

        <button type="submit" style={{ width: "95%", padding: "12px", backgroundColor: "#4CAF50", color: "white", cursor: "pointer", borderRadius: "5px", border: "none", fontSize: "16px", fontWeight: "bold", marginTop: "10px" }}>
          Save Registration
        </button>
      </form>
    </div>
  );
};

export default StudentRegistration;
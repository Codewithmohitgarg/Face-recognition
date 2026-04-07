import React, { useRef, useState, useEffect } from "react";
import * as faceapi from "face-api.js";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const MarkAttendance = () => {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [labeledDescriptors, setLabeledDescriptors] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isProcessing, setIsProcessing] = useState(false); // New Loading State

  const imageRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedInfo = localStorage.getItem('teacherInfo');
    if (!storedInfo) {
      alert("Bhai pehle login toh kar le!");
      navigate('/login');
      return;
    }
    setTeacherInfo(JSON.parse(storedInfo));

    const loadModelsAndData = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);
        console.log("Models Loaded Successfully");
        setModelsLoaded(true);
        await loadRegisteredFaces();
      } catch (err) {
        console.error("Model Loading Error:", err);
        alert("AI Models load nahi ho paye. Check 'public/models' folder.");
      }
    };
    loadModelsAndData();
  }, [navigate]);

  const loadRegisteredFaces = async () => {
    try {
      const response = await axios.get('https://backend-p5yp.onrender.com/api/students');
      const students = response.data;
      if (students.length === 0) {
        console.warn("No students found in DB");
        return;
      }

      const descriptors = await Promise.all(
        students.map(async (student) => {
          try {
            const imgUrl = `https://backend-p5yp.onrender.com${student.imagePath}`;
            const img = await faceapi.fetchImage(imgUrl);
            const detection = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor();
            if (!detection) {
                console.log(`Face not found for student: ${student.rollNo}`);
                return null;
            }
            return new faceapi.LabeledFaceDescriptors(student.rollNo, [detection.descriptor]);
          } catch (e) {
            return null;
          }
        })
      );
      const validDescriptors = descriptors.filter(d => d !== null);
      setLabeledDescriptors(validDescriptors);
      console.log(`Loaded ${validDescriptors.length} student face profiles.`);
    } catch (error) {
      console.error("Error loading student faces:", error);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      setAttendanceList([]);
    }
  };

  const handleScanClass = async () => {
    console.log("Scan Button Clicked!"); // Yeh check karne ke liye ki click hua ya nahi
    
    if (isProcessing) return; // Baar baar click hone se rokne ke liye

    // Check validations
    if (!selectedSubject || !startTime || !endTime) {
        alert("Bhai Subject aur Time Slot select karna zaroori hai!");
        return;
    }

    if (!selectedImage || !imageRef.current) {
        alert("Pehle classroom ki photo toh daal!");
        return;
    }

    if (labeledDescriptors.length === 0) {
        alert("Database mein koi valid student face data nahi mila. Naya student register kar clear photo ke sath.");
        return;
    }

    try {
        setIsProcessing(true);
        console.log("Detecting faces in classroom photo...");

        const detections = await faceapi.detectAllFaces(imageRef.current)
            .withFaceLandmarks()
            .withFaceDescriptors();

        console.log(`Detected ${detections.length} faces in photo.`);

        if (detections.length === 0) {
            alert("Is photo mein koi face nahi mila! Clear photo upload kar.");
            setIsProcessing(false);
            return;
        }

        const faceMatcher = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
        const presentStudents = [];

        detections.forEach(fd => {
            const bestMatch = faceMatcher.findBestMatch(fd.descriptor);
            if (bestMatch.label !== "unknown") {
                presentStudents.push(bestMatch.label);
            }
        });

        console.log("Matched Students:", presentStudents);

        if (presentStudents.length > 0) {
            await markAttendanceInDB(presentStudents);
        } else {
            alert("Faces detect hue, par koi bhi registered student se match nahi hua.");
        }
    } catch (err) {
        console.error("Scanning Error:", err);
        alert("Scanning ke time error aaya: " + err.message);
    } finally {
        setIsProcessing(false);
    }
  };

  const markAttendanceInDB = async (rollNumbers) => {
    try {
      const response = await axios.post('https://backend-p5yp.onrender.com/api/attendance', {
        presentRollNos: rollNumbers,
        subjectName: selectedSubject,
        teacherId: teacherInfo.id,
        startTime: startTime,
        endTime: endTime
      });
      setAttendanceList(rollNumbers);
      alert("Attendance Successfully Saved in Database!");
    } catch (error) {
      console.error("Save Attendance Error:", error);
      alert("Backend error: " + (error.response?.data?.message || "Server connect nahi ho raha."));
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h2 style={{ color: "#333" }}>Take Attendance (AI Face Recognition)</h2>

      {teacherInfo && (
        <div style={{ margin: "20px auto", padding: "20px", backgroundColor: "#f1f8ff", borderRadius: "10px", maxWidth: "700px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)" }}>
          <p style={{ fontSize: "18px", marginBottom: "15px" }}>Teacher: <strong>{teacherInfo.name}</strong></p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "20px" }}>
            <div>
              <label style={{ display: "block", fontWeight: "bold" }}>Subject</label>
              <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} style={{ padding: "8px", borderRadius: "5px", width: "150px" }}>
                <option value="">-- Select --</option>
                {teacherInfo.subjects.map((sub, i) => <option key={i} value={sub}>{sub}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontWeight: "bold" }}>Start Time</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} style={{ padding: "7px", borderRadius: "5px" }} />
            </div>
            <div>
              <label style={{ display: "block", fontWeight: "bold" }}>End Time</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} style={{ padding: "7px", borderRadius: "5px" }} />
            </div>
          </div>
        </div>
      )}

      <div style={{ margin: "30px 0" }}>
        <input type="file" accept="image/*" id="fileInput" onChange={handleImageUpload} style={{ marginBottom: "20px" }} />
        <br />
        {selectedImage && (
          <div style={{ position: "relative", display: "inline-block" }}>
            <img ref={imageRef} src={selectedImage} alt="Classroom" style={{ maxWidth: "90%", maxHeight: "500px", borderRadius: "10px", border: "4px solid #2196F3" }} />
          </div>
        )}
      </div>

      <button
        onClick={handleScanClass}
        disabled={isProcessing || !modelsLoaded}
        style={{
          padding: "15px 40px",
          backgroundColor: isProcessing ? "#ccc" : "#4CAF50",
          color: "white",
          cursor: isProcessing ? "not-allowed" : "pointer",
          fontSize: "18px",
          borderRadius: "8px",
          border: "none",
          fontWeight: "bold",
          boxShadow: "0 4px 6px rgba(0,0,0,0.2)"
        }}
      >
        {isProcessing ? "🔍 Processing AI..." : "Scan & Save Attendance"}
      </button>

      {attendanceList.length > 0 && (
        <div style={{ marginTop: "30px", padding: "20px", backgroundColor: "#e8f5e9", borderRadius: "10px", border: "2px solid #4CAF50", display: "inline-block" }}>
          <h3 style={{ color: "#2e7d32", margin: "0 0 10px 0" }}>Present Students:</h3>
          <p style={{ fontSize: "20px", fontWeight: "bold", margin: 0 }}>{attendanceList.join(", ")}</p>
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;
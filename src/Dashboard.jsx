import React, { useState, useEffect } from "react";
import axios from "axios";

const Dashboard = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await axios.get('https://backend-p5yp.onrender.com/api/attendance');
        setLogs(response.data);
        setLoading(false);
      } catch (err) {
        setError("Logs load karne mein problem hui.");
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  // NAYA: 24-hour time ko 12-hour (AM/PM) format mein badalna
  const formatTimeAMPM = (time24) => {
    if (!time24) return "Unknown Time";
    let [hours, minutes] = time24.split(':');
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12; // 0 baje ko 12 bana do
    return `${hours}:${minutes} ${ampm}`;
  };

  // Group karna aur Time ke hisaab se Sort karna
  const groupLogsByDate = (logsArray) => {
    const grouped = {};
    logsArray.forEach((log) => {
      const dateKey = formatDate(log.date); 
      if (!grouped[dateKey]) grouped[dateKey] = []; 
      grouped[dateKey].push(log); 
    });

    // NAYA LOGIC: Har din ke andar time ke hisaab se subah se shaam tak sort karna
    Object.keys(grouped).forEach(date => {
        grouped[date].sort((a, b) => {
            if(!a.startTime || !b.startTime) return 0;
            return a.startTime.localeCompare(b.startTime); // String comparison 24hr format mein perfect kaam karta hai
        });
    });

    return grouped;
  };

  const groupedAttendance = groupLogsByDate(logs);

  return (
    <div style={{ maxWidth: "1000px", margin: "40px auto", padding: "20px", fontFamily: "sans-serif" }}>
      <h2 style={{ textAlign: "center", marginBottom: "40px", color: "#333", fontSize: "28px" }}>
        📊 College Attendance Logs
      </h2>

      {loading && <p style={{ textAlign: "center", fontSize: "18px" }}>Loading records...</p>}
      {error && <p style={{ textAlign: "center", color: "red", fontWeight: "bold" }}>{error}</p>}
      
      {!loading && Object.keys(groupedAttendance).length === 0 && (
        <p style={{ textAlign: "center", fontSize: "18px", color: "#666", padding: "40px", backgroundColor: "#f9f9f9" }}>
          Abhi tak koi attendance mark nahi hui hai.
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
        {Object.keys(groupedAttendance).map((dateKey) => (
          <div key={dateKey} style={{ border: "1px solid #ddd", borderRadius: "12px", overflow: "hidden", boxShadow: "0 4px 10px rgba(0,0,0,0.05)", backgroundColor: "#fff" }}>
            
            {/* Header: Date */}
            <div style={{ backgroundColor: "#2196F3", color: "white", padding: "15px 25px", fontSize: "20px", fontWeight: "bold" }}>
              📅 {dateKey}
            </div>

            {/* List of Classes */}
            <div style={{ padding: "0" }}>
              {groupedAttendance[dateKey].map((record, index) => (
                <div key={record._id} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", padding: "20px 25px",
                  borderBottom: index !== groupedAttendance[dateKey].length - 1 ? "1px solid #eee" : "none",
                  backgroundColor: index % 2 === 0 ? "#fff" : "#fafafa" 
                }}>
                  
                  {/* Left: Time, Subject & Teacher */}
                  <div style={{ flex: "1", minWidth: "250px", marginBottom: "10px" }}>
                    {/* Time Slot yahan dikhega */}
                    <div style={{ display: "inline-block", backgroundColor: "#ffe0b2", color: "#e65100", padding: "4px 10px", borderRadius: "4px", fontSize: "13px", fontWeight: "bold", marginBottom: "8px" }}>
                        🕒 {formatTimeAMPM(record.startTime)} - {formatTimeAMPM(record.endTime)}
                    </div>
                    
                    <h3 style={{ margin: "0 0 5px 0", color: "#333", fontSize: "22px", textTransform: "capitalize" }}>
                      📘 {record.subjectName}
                    </h3>
                    <p style={{ margin: "0", color: "#666", fontSize: "15px" }}>
                      👨‍🏫 Teacher: <span style={{ color: "#000", fontWeight: "bold" }}>{record.teacher ? record.teacher.name : "Unknown"}</span>
                    </p>
                  </div>

                  {/* Right: Roll Nos */}
                  <div style={{ flex: "2", minWidth: "300px" }}>
                    <div style={{ backgroundColor: "#e8f5e9", padding: "12px 15px", borderRadius: "8px", borderLeft: "4px solid #4CAF50" }}>
                      <span style={{ fontWeight: "bold", color: "#2e7d32", display: "block", marginBottom: "5px" }}>
                        ✅ Present Students ({record.presentStudents.length}):
                      </span>
                      <span style={{ color: "#333", fontSize: "15px", fontWeight: "500", wordWrap: "break-word", lineHeight: "1.5" }}>
                        {record.presentStudents.length > 0 ? record.presentStudents.join(", ") : <span style={{ color: "#d32f2f" }}>None (Class Empty)</span>}
                      </span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
import React from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="container" style={{ textAlign: "center" }}>
      <h2>Welcome to the Student-Teacher Appointment System</h2>
      <p>
        A simple portal to help students book appointments with their teachers
        and receive responses. Teachers can approve, cancel, or reply to bookings.
      </p>

      <div style={{ marginTop: "2rem", display: "flex", justifyContent: "center", gap: "20px" }}>
        <button onClick={() => navigate("/register")}>Register</button>
        <button onClick={() => navigate("/login")}>Login</button>
      </div>
    </div>
  );
};

export default Home;

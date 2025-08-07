import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase/firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  getDoc,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const TeacherDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [teacherEmail, setTeacherEmail] = useState("");
  const [replies, setReplies] = useState({});

  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  useEffect(() => {
    const fetchTeacherEmail = async () => {
      const uid = auth.currentUser?.uid;
      if (uid) {
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setTeacherEmail(userSnap.data().email);
        }
      }
    };

    fetchTeacherEmail();
  }, []);

  useEffect(() => {
    if (!teacherEmail) return;

    const q = query(
      collection(db, "appointments"),
      where("teacherEmail", "==", teacherEmail)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setAppointments(data);
    });

    return () => unsubscribe();
  }, [teacherEmail]);

  const updateStatus = async (id, status) => {
    const appointmentRef = doc(db, "appointments", id);
    await updateDoc(appointmentRef, { status });
  };

  const sendReply = async (id) => {
    const replyMessage = replies[id];
    if (!replyMessage) return;

    const appointmentRef = doc(db, "appointments", id);
    await updateDoc(appointmentRef, { reply: replyMessage });
    setReplies((prev) => ({ ...prev, [id]: "" }));
  };

  return (
    <div className="container">
      <h2>Teacher Dashboard</h2>
      <button className="logout-btn" onClick={handleLogout}>Logout</button>

      <h3>Incoming Appointments</h3>
      {appointments.length === 0 && <p>No appointments yet.</p>}
      {appointments.map((appt) => (
        <div key={appt.id} className="appointment-card">
          <p><strong>Student:</strong> {appt.studentEmail}</p>
          <p><strong>Subject:</strong> {appt.subject}</p>
          <p><strong>Purpose:</strong> {appt.purpose}</p>
          <p><strong>Message:</strong> {appt.message}</p>
          <p><strong>Status:</strong> {appt.status}</p>

          <label>Reply:</label>
          <textarea
            value={replies[appt.id] || ""}
            onChange={(e) =>
              setReplies((prev) => ({ ...prev, [appt.id]: e.target.value }))
            }
          ></textarea>

          <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
            <button onClick={() => updateStatus(appt.id, "approved")}>
              Approve
            </button>
            <button onClick={() => updateStatus(appt.id, "cancelled")}>
              Cancel
            </button>
            <button onClick={() => sendReply(appt.id)}>Send Reply</button>
          </div>

          {appt.reply && (
            <p style={{ marginTop: "10px" }}>
              <strong>You replied:</strong> {appt.reply}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default TeacherDashboard;

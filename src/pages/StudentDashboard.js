import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  onSnapshot,
  doc,
  getDoc,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const StudentDashboard = () => {
  const [teachers, setTeachers] = useState([]);
  const [subject, setSubject] = useState("");
  const [purpose, setPurpose] = useState("");
  const [message, setMessage] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [studentEmail, setStudentEmail] = useState("");

  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  useEffect(() => {
    const fetchStudentEmail = async () => {
      const uid = auth.currentUser?.uid;
      if (uid) {
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setStudentEmail(userSnap.data().email);
        }
      }
    };

    fetchStudentEmail();
  }, []);

  useEffect(() => {
    const fetchTeachers = async () => {
      const q = query(collection(db, "users"), where("role", "==", "teacher"));
      const querySnapshot = await getDocs(q);
      const teacherList = querySnapshot.docs.map((doc) => doc.data());
      setTeachers(teacherList);
    };

    fetchTeachers();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "appointments"), where("studentEmail", "==", studentEmail));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setAppointments(data);
    });

    return () => unsubscribe();
  }, [studentEmail]);

  const handleAppointmentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTeacher || !subject || !purpose || !message) return;

    await addDoc(collection(db, "appointments"), {
      teacherEmail: selectedTeacher,
      subject,
      purpose,
      message,
      studentEmail,
      status: "pending",
      reply: "",
    });

    setSelectedTeacher("");
    setSubject("");
    setPurpose("");
    setMessage("");
  };

  return (
    <div className="container">
      <h2>Student Dashboard</h2>
      <button className="logout-btn" onClick={handleLogout}>Logout</button>

      <form onSubmit={handleAppointmentSubmit}>
        <h3>Book an Appointment</h3>

        <label>Teacher:</label>
        <select
          value={selectedTeacher}
          onChange={(e) => setSelectedTeacher(e.target.value)}
          required
        >
          <option value="">Select a teacher</option>
          {teachers.map((teacher) => (
            <option key={teacher.email} value={teacher.email}>
              {teacher.name || teacher.email}
            </option>
          ))}
        </select>

        <label>Subject:</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />

        <label>Purpose:</label>
        <input
          type="text"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          required
        />

        <label>Message:</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        ></textarea>

        <button type="submit">Submit Appointment</button>
      </form>

      <hr />

      <h3>Your Appointments</h3>
      {appointments.length === 0 && <p>No appointments yet.</p>}
      {appointments.map((appt) => (
        <div key={appt.id} className="appointment-card">
          <p><strong>Teacher:</strong> {appt.teacherEmail}</p>
          <p><strong>Subject:</strong> {appt.subject}</p>
          <p><strong>Purpose:</strong> {appt.purpose}</p>
          <p><strong>Message:</strong> {appt.message}</p>
          <p><strong>Status:</strong> {appt.status}</p>
          {appt.reply && (
            <p><strong>Teacher's Reply:</strong> {appt.reply}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default StudentDashboard;

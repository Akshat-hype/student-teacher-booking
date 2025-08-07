// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase/firebase";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const [teachers, setTeachers] = useState([]);
  const [newTeacher, setNewTeacher] = useState({
    name: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const fetchTeachers = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "teacher"));
      const querySnapshot = await getDocs(q);

      const teacherList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setTeachers(teacherList);
    } catch (error) {
      console.error("Error fetching teachers:", error);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleAddTeacher = async () => {
    try {
      await addDoc(collection(db, "users"), {
        name: newTeacher.name,
        email: newTeacher.email,
        role: "teacher",
      });

      setNewTeacher({ name: "", email: "", password: "" });
      fetchTeachers();
    } catch (error) {
      console.error("Error adding teacher:", error);
    }
  };

  const handleDeleteTeacher = async (id) => {
    try {
      await deleteDoc(doc(db, "users", id));
      fetchTeachers();
    } catch (error) {
      console.error("Error deleting teacher:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Admin Dashboard</h2>
        <button onClick={handleLogout} style={{ padding: "8px 12px" }}>
          Logout
        </button>
      </div>

      {/* Add Teacher Form */}
      <div style={{ marginBottom: "2rem" }}>
        <h3>Add New Teacher</h3>
        <input
          type="text"
          placeholder="Name"
          value={newTeacher.name}
          onChange={(e) =>
            setNewTeacher({ ...newTeacher, name: e.target.value })
          }
        />
        <input
          type="email"
          placeholder="Email"
          value={newTeacher.email}
          onChange={(e) =>
            setNewTeacher({ ...newTeacher, email: e.target.value })
          }
        />
        <button onClick={handleAddTeacher}>Add Teacher</button>
      </div>

      {/* Display Teachers */}
      <h3>Registered Teachers</h3>
      {teachers.length === 0 ? (
        <p>No teachers found.</p>
      ) : (
        <ul>
          {teachers.map((teacher) => (
            <li key={teacher.id} style={{ marginBottom: "1rem" }}>
              <strong>{teacher.name || "Unnamed"}</strong> <br />
              {teacher.email}
              <br />
              <button
                style={{ marginTop: "5px" }}
                onClick={() => handleDeleteTeacher(teacher.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminDashboard;

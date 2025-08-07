// src/ProtectedRoute.js

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();
  console.log("Current User:", currentUser);

  return currentUser ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;

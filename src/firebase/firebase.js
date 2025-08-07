// src/firebase/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBxirNJcnyAV31UcnrGK9yj8TSaNtHMSqQ",
  authDomain: "student-teacher-appointm-a3d38.firebaseapp.com",
  projectId: "student-teacher-appointm-a3d38",
  storageBucket: "student-teacher-appointm-a3d38.firebasestorage.app",
  messagingSenderId: "478803031069",
  appId: "1:478803031069:web:50a862f07e3f2b7f3082f4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };

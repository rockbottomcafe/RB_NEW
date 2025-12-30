
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCMbqjkw-v2g1z93RsGqe7h3YS8CMcWWEQ",
  authDomain: "rbpos-2d01e.firebaseapp.com",
  projectId: "rbpos-2d01e",
  storageBucket: "rbpos-2d01e.firebasestorage.app",
  messagingSenderId: "311698066496",
  appId: "1:311698066496:web:b9648f5dd28a2c2ebf63a5",
  measurementId: "G-8BWN8XP8XD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };

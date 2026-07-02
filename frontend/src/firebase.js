import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCOdtUZfrXHFsmOHDSVlN6anfXAxwDD4Kw",
  authDomain: "smart-opd-a9e60.firebaseapp.com",
  databaseURL: "https://smart-opd-a9e60-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smart-opd-a9e60",
  storageBucket: "smart-opd-a9e60.firebasestorage.app",
  messagingSenderId: "505343888894",
  appId: "1:505343888894:web:4e7f118bbb49f7338ec4af",
  measurementId: "G-D0H1WH7VMZ"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);
export const auth = getAuth(app);
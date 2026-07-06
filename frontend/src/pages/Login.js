import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import { ref, set, get } from "firebase/database";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");
  const [isRegister, setIsRegister] = useState(false);

  const createPatientId = () => `PAT${Math.floor(1000 + Math.random() * 9000)}`;

  const handleAuth = async () => {
    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const patientId = role === "patient" ? createPatientId() : "";

        await set(ref(db, `users/${userCredential.user.uid}`), {
          email,
          role,
          patientId,
          createdAt: Date.now()
        });

        if (role === "patient") {
          alert(`Account Created\nPatient ID: ${patientId}`);
        } else {
          alert("Account Created");
        }

        navigate(role === "patient" ? "/patient" : role === "doctor" ? "/doctor" : role === "pharmacist" ? "/pharmacy" : "/admin");
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const snapshot = await get(ref(db, `users/${userCredential.user.uid}`));
        const userData = snapshot.val();

        if (!userData) {
          alert("User profile not found");
          return;
        }

        if (userData.role === "patient") {
          navigate("/patient");
        } else if (userData.role === "doctor") {
          navigate("/doctor");
        } else if (userData.role === "pharmacist") {
          navigate("/pharmacy");
        } else if (userData.role === "admin") {
          navigate("/admin");
        } else {
          alert("Role not found");
        }
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="hero-shell">
      <div className="page-card">
        <div className="section-intro">
          <p className="section-badge">Welcome to Smart OPD</p>
          <h1 className="section-title">Secure login for every hospital role</h1>
          <p className="page-subtitle">Choose your user type, then sign in or create an account with a clean experience designed for patients, doctors, pharmacists, and admins.</p>
        </div>

        <div className="toggle-row">
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            className={`toggle-pill ${!isRegister ? "active" : ""}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            className={`toggle-pill ${isRegister ? "active" : ""}`}
          >
            Sign Up
          </button>
        </div>

        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-field"
        />
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-field"
        />

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="select-field"
        >
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
          <option value="pharmacist">Pharmacist</option>
          <option value="admin">Admin</option>
        </select>

        <button onClick={handleAuth} className="btn-primary btn-wide">
          {isRegister ? "Create Account" : "Login"}
        </button>
      </div>
    </div>
  );
}

export default Login;

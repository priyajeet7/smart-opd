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
    <div style={{ minHeight: "100vh", background: "#f5f9ff", display: "flex", justifyContent: "center", alignItems: "center", fontFamily: "Arial" }}>
      <div style={{ background: "white", padding: "40px", borderRadius: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", width: "380px" }}>
        <h1 style={{ textAlign: "center", color: "#1976d2" }}>Smart OPD</h1>
        <p style={{ textAlign: "center", color: "#555" }}>{isRegister ? "Create your account" : "Login to continue"}</p>

        <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginBottom: "20px" }}>
          <button onClick={() => setIsRegister(false)} style={{ padding: "8px 14px", border: "none", borderRadius: "8px", cursor: "pointer", background: !isRegister ? "#1976d2" : "#e3f2fd", color: !isRegister ? "white" : "#1976d2" }}>Login</button>
          <button onClick={() => setIsRegister(true)} style={{ padding: "8px 14px", border: "none", borderRadius: "8px", cursor: "pointer", background: isRegister ? "#1976d2" : "#e3f2fd", color: isRegister ? "white" : "#1976d2" }}>Sign Up</button>
        </div>

        <input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ display: "block", margin: "12px 0", padding: "10px", width: "100%", boxSizing: "border-box" }} />
        <input type="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ display: "block", margin: "12px 0", padding: "10px", width: "100%", boxSizing: "border-box" }} />

        <select value={role} onChange={(e) => setRole(e.target.value)} style={{ display: "block", margin: "12px 0", padding: "10px", width: "100%" }}>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
          <option value="pharmacist">Pharmacist</option>
          <option value="admin">Admin</option>
        </select>

        <button onClick={handleAuth} style={{ width: "100%", padding: "12px", backgroundColor: "#1976d2", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", marginTop: "10px" }}>
          {isRegister ? "Create Account" : "Login"}
        </button>
      </div>
    </div>
  );
}

export default Login;
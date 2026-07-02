import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ref, push, get } from "firebase/database";
import { db, auth } from "../firebase";
import Navbar from "../components/Navbar";

function BookingPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [disease, setDisease] = useState("");

  const saveAppointment = async () => {
    try {
      if (!auth.currentUser) {
        alert("Please login first");
        navigate("/login");
        return;
      }

      if (!name.trim() || !age || !disease.trim()) {
        alert("Please fill all fields");
        return;
      }

      const userSnapshot = await get(ref(db, `users/${auth.currentUser.uid}`));
      const userData = userSnapshot.val();

      if (!userData || userData.role !== "patient") {
        alert("Only patients can book appointments");
        navigate("/patient");
        return;
      }

      const today = new Date().toISOString().split("T")[0];
      const appointmentsSnapshot = await get(ref(db, "appointments"));
      const appointmentsData = appointmentsSnapshot.val() || {};
      const todayCount = Object.values(appointmentsData).filter((appointment) => {
        const appointmentDate = appointment?.appointmentDate || (appointment?.createdAt ? new Date(appointment.createdAt).toISOString().split("T")[0] : "");
        return appointmentDate === today;
      }).length;

      const token = todayCount + 1;

      await push(ref(db, "appointments"), {
        patientId: userData.patientId || "",
        patientName: name.trim(),
        userEmail: auth.currentUser.email,
        age: Number(age),
        disease: disease.trim(),
        token,
        status: "Waiting",
        createdAt: Date.now(),
        appointmentDate: today
      });

      navigate("/queue", {
        state: {
          patientName: name.trim(),
          age: Number(age),
          disease: disease.trim(),
          token
        }
      });
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div style={{ fontFamily: "Arial", background: "#f7fbff", minHeight: "100vh" }}>
      <Navbar title="Book Appointment" />

      <div style={{ padding: "40px", maxWidth: "450px", margin: "0 auto" }}>
        <div style={{ background: "white", padding: "30px", borderRadius: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}>
          <h2 style={{ color: "#1976d2" }}>New OPD Booking</h2>
          <p style={{ color: "#666" }}>Fill in your details to get a token.</p>

          <input type="text" placeholder="Enter Name" value={name} onChange={(e) => setName(e.target.value)} style={{ display: "block", margin: "12px 0", padding: "10px", width: "100%", boxSizing: "border-box" }} />
          <input type="number" placeholder="Enter Age" value={age} onChange={(e) => setAge(e.target.value)} style={{ display: "block", margin: "12px 0", padding: "10px", width: "100%", boxSizing: "border-box" }} />
          <input type="text" placeholder="Enter Disease" value={disease} onChange={(e) => setDisease(e.target.value)} style={{ display: "block", margin: "12px 0", padding: "10px", width: "100%", boxSizing: "border-box" }} />

          <button type="button" onClick={saveAppointment} style={{ width: "100%", padding: "12px", backgroundColor: "#1976d2", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", marginTop: "10px" }}>
            Confirm Booking
          </button>
        </div>
      </div>
    </div>
  );
}

export default BookingPage;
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
    <div className="hero-shell">
      <Navbar title="Book Appointment" />

      <div className="page-card page-card-wide">
        <div className="page-header">
          <div>
            <p className="page-subtitle">Reserve your OPD token in a few taps.</p>
            <h2 className="section-title">New Appointment</h2>
          </div>
        </div>

        <div className="form-grid">
          <input
            type="text"
            placeholder="Enter name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
          />
          <input
            type="number"
            placeholder="Enter age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Enter disease"
            value={disease}
            onChange={(e) => setDisease(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="form-actions">
          <button type="button" onClick={saveAppointment} className="btn-primary btn-wide">
            Confirm Booking
          </button>
        </div>
      </div>
    </div>
  );
}

export default BookingPage;

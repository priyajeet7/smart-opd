import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ref, get, onValue } from "firebase/database";
import { db, auth } from "../firebase";
import Navbar from "../components/Navbar";

function QueueTracking() {
  const location = useLocation();
  const [queueData, setQueueData] = useState({
    patientName: location.state?.patientName || "",
    age: location.state?.age || "",
    disease: location.state?.disease || "",
    token: location.state?.token || null,
    date: location.state?.date || new Date().toISOString().split("T")[0],
    currentToken: null,
    patientsAhead: 0
  });

  useEffect(() => {
    const loadQueue = async () => {
      if (!auth.currentUser) {
        return;
      }

      const userSnapshot = await get(ref(db, `users/${auth.currentUser.uid}`));
      const userData = userSnapshot.val() || {};
      const today = new Date().toISOString().split("T")[0];

      const appointmentsRef = ref(db, "appointments");
      onValue(appointmentsRef, (snapshot) => {
        const data = snapshot.val() || {};
        const todayAppointments = Object.entries(data)
          .map(([id, appointment]) => ({ id, ...appointment }))
          .filter((appointment) => {
            const appointmentDate = appointment.appointmentDate || (appointment.createdAt ? new Date(appointment.createdAt).toISOString().split("T")[0] : "");
            return appointmentDate === today;
          });

        const myAppointment = todayAppointments.find((appointment) => appointment.patientId === userData.patientId || appointment.userEmail === auth.currentUser?.email) || null;
        const activeAppointments = todayAppointments.filter((appointment) => appointment.status !== "Completed").sort((a, b) => Number(a.token || 0) - Number(b.token || 0));
        const currentToken = activeAppointments[0]?.token || null;
        const patientsAhead = myAppointment ? activeAppointments.filter((appointment) => Number(appointment.token || 0) < Number(myAppointment.token || 0)).length : 0;

        setQueueData((prev) => ({
          ...prev,
          patientName: myAppointment?.patientName || prev.patientName,
          age: myAppointment?.age || prev.age,
          disease: myAppointment?.disease || prev.disease,
          token: myAppointment?.token || prev.token,
          date: today,
          currentToken,
          patientsAhead
        }));
      });
    };

    loadQueue();
  }, []);

  return (
    <div className="hero-shell">
      <Navbar title="Queue Tracking" />

      <div className="page-container">
        <div className="page-header centered">
          <div>
            <p className="page-subtitle">Stay updated with the live token system and your queue position.</p>
            <h1 className="page-title">Queue Tracking</h1>
          </div>
        </div>

        <div className="track-card">
          <p><strong>Date:</strong> {queueData.date}</p>
          <p><strong>Patient:</strong> {queueData.patientName}</p>
          <p><strong>Age:</strong> {queueData.age}</p>
          <p><strong>Disease:</strong> {queueData.disease}</p>
          <p><strong>Current Token:</strong> {queueData.currentToken || "—"}</p>
          <p><strong>Your Token:</strong> {queueData.token || "—"}</p>
          <p><strong>Patients Ahead:</strong> {queueData.patientsAhead}</p>

          <div className="token-display">{queueData.token || "—"}</div>
        </div>
      </div>
    </div>
  );
}

export default QueueTracking;

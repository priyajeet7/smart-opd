import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../firebase";
import Navbar from "../components/Navbar";

function AdminDashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    appointments: 0,
    prescriptions: 0,
    medicineOrders: 0,
    completedAppointments: 0
  });

  useEffect(() => {
    const usersRef = ref(db, "users");
    const appointmentsRef = ref(db, "appointments");
    const prescriptionsRef = ref(db, "prescriptions");
    const ordersRef = ref(db, "medicineOrders");

    onValue(usersRef, (snapshot) => {
      const data = snapshot.val() || {};
      const patients = Object.values(data).filter((user) => user.role === "patient").length;
      setStats((prev) => ({ ...prev, patients }));
    });

    onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const appointments = Object.values(data);
      const completedAppointments = appointments.filter((appointment) => appointment.status === "Completed").length;
      setStats((prev) => ({ ...prev, appointments: appointments.length, completedAppointments }));
    });

    onValue(prescriptionsRef, (snapshot) => {
      const data = snapshot.val() || {};
      setStats((prev) => ({ ...prev, prescriptions: Object.keys(data || {}).length }));
    });

    onValue(ordersRef, (snapshot) => {
      const data = snapshot.val() || {};
      setStats((prev) => ({ ...prev, medicineOrders: Object.keys(data || {}).length }));
    });
  }, []);

  return (
    <div style={{ fontFamily: "Arial", background: "#f7fbff", minHeight: "100vh" }}>
      <Navbar title="Admin Dashboard" />

      <div style={{ padding: "40px", maxWidth: "1000px", margin: "0 auto" }}>
        <h2 style={{ color: "#1976d2" }}>Analytics Overview</h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginTop: "20px" }}>
          <div style={{ background: "#e8f4ff", padding: "20px", borderRadius: "12px" }}>
            <h3>Total Patients</h3>
            <h2>{stats.patients}</h2>
          </div>
          <div style={{ background: "#e8f5e9", padding: "20px", borderRadius: "12px" }}>
            <h3>Total Appointments</h3>
            <h2>{stats.appointments}</h2>
          </div>
          <div style={{ background: "#fff8e1", padding: "20px", borderRadius: "12px" }}>
            <h3>Total Prescriptions</h3>
            <h2>{stats.prescriptions}</h2>
          </div>
          <div style={{ background: "#f3e5f5", padding: "20px", borderRadius: "12px" }}>
            <h3>Total Medicine Orders</h3>
            <h2>{stats.medicineOrders}</h2>
          </div>
        </div>

        <div style={{ marginTop: "24px", background: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <h3>Quick Summary</h3>
          <p><strong>Completed Appointments:</strong> {stats.completedAppointments}</p>
          <p><strong>Pending Work:</strong> {Math.max(stats.appointments - stats.completedAppointments, 0)}</p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
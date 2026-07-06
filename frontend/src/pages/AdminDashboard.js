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
    <div className="hero-shell">
      <Navbar title="Admin Dashboard" />

      <div className="page-body">
        <div className="page-card">
          <div className="section-row">
            <div>
              <h2 className="section-title">Analytics Overview</h2>
              <p className="page-subtitle">Keep your hospital operations tight with a fast, modern executive view.</p>
            </div>
            <div className="button-group">
              <button className="btn-secondary">Refresh data</button>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stats-card">
              <h3>Total Patients</h3>
              <h2>{stats.patients}</h2>
            </div>
            <div className="stats-card">
              <h3>Total Appointments</h3>
              <h2>{stats.appointments}</h2>
            </div>
            <div className="stats-card">
              <h3>Total Prescriptions</h3>
              <h2>{stats.prescriptions}</h2>
            </div>
            <div className="stats-card">
              <h3>Total Medicine Orders</h3>
              <h2>{stats.medicineOrders}</h2>
            </div>
          </div>

          <div className="stats-card spacing">
            <h3>Quick Summary</h3>
            <p><strong>Completed Appointments:</strong> {stats.completedAppointments}</p>
            <p><strong>Pending Work:</strong> {Math.max(stats.appointments - stats.completedAppointments, 0)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

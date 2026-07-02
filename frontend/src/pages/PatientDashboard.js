import { useEffect, useState } from "react";
import { ref, onValue, push, get } from "firebase/database";
import { db, auth } from "../firebase";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

function PatientDashboard() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [queueInfo, setQueueInfo] = useState({ currentToken: null, yourToken: null, patientsAhead: 0 });

  useEffect(() => {
    const loadData = async () => {
      if (!auth.currentUser) {
        return;
      }

      const userSnapshot = await get(ref(db, `users/${auth.currentUser.uid}`));
      const userData = userSnapshot.val() || {};
      setPatientId(userData.patientId || "");

      const patientIdValue = userData.patientId || "";

      const prescriptionsRef = ref(db, "prescriptions");
      onValue(prescriptionsRef, (snapshot) => {
        const data = snapshot.val() || {};
        const prescriptionList = Object.entries(data)
          .map(([id, prescription]) => ({ id, ...prescription }))
          .filter((prescription) => prescription.patientId === patientIdValue)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setPrescriptions(prescriptionList);
      });

      const appointmentsRef = ref(db, "appointments");
      onValue(appointmentsRef, (snapshot) => {
        const data = snapshot.val() || {};
        const appointmentList = Object.entries(data)
          .map(([id, appointment]) => ({ id, ...appointment }))
          .filter((appointment) => appointment.patientId === patientIdValue || appointment.userEmail === auth.currentUser?.email)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        setAppointments(appointmentList);

        const today = new Date().toISOString().split("T")[0];
        const todayAppointments = appointmentList.filter((appointment) => (appointment.appointmentDate || (appointment.createdAt ? new Date(appointment.createdAt).toISOString().split("T")[0] : "")) === today);
        const sortedToday = [...todayAppointments].sort((a, b) => Number(a.token || 0) - Number(b.token || 0));
        const myAppointment = sortedToday.find((appointment) => appointment.patientId === patientIdValue) || sortedToday[0] || null;
        const activeAppointments = sortedToday.filter((appointment) => appointment.status !== "Completed");
        const currentToken = activeAppointments[0]?.token || null;
        const yourToken = myAppointment?.token || null;
        const patientsAhead = activeAppointments.filter((appointment) => Number(appointment.token || 0) < Number(yourToken || 0)).length;

        setQueueInfo({ currentToken, yourToken, patientsAhead });
      });

      const ordersRef = ref(db, "medicineOrders");
      onValue(ordersRef, (snapshot) => {
        const data = snapshot.val() || {};
        const myOrders = Object.entries(data)
          .map(([id, order]) => ({ id, ...order }))
          .filter((order) => order.patientId === patientIdValue)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setOrders(myOrders);
      });
    };

    loadData();
  }, []);

  const orderMedicine = async (prescription) => {
    await push(ref(db, "medicineOrders"), {
      prescriptionId: prescription.id,
      patientId: prescription.patientId,
      patientName: prescription.patientName,
      userEmail: auth.currentUser?.email || "",
      medicine: prescription.medicine,
      dosage: prescription.dosage,
      status: "Pending",
      createdAt: Date.now()
    });

    alert("Medicine Order Placed");
  };

  return (
    <div style={{ fontFamily: "Arial", background: "#f7fbff", minHeight: "100vh" }}>
      <Navbar title="Patient Dashboard" />

      <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h2 style={{ margin: 0, color: "#1976d2" }}>Welcome Patient</h2>
            <p style={{ margin: "6px 0 0", color: "#555" }}>Patient ID: {patientId || "Loading..."}</p>
          </div>
          <button onClick={() => navigate("/booking")} style={{ padding: "12px 20px", backgroundColor: "#1976d2", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>
            New OPD
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          <div style={{ background: "#e8f4ff", padding: "18px", borderRadius: "12px" }}>
            <h4 style={{ margin: "0 0 8px" }}>Patient ID</h4>
            <p style={{ margin: 0, fontWeight: "bold" }}>{patientId || "Loading..."}</p>
          </div>
          <div style={{ background: "#fff8e1", padding: "18px", borderRadius: "12px" }}>
            <h4 style={{ margin: "0 0 8px" }}>Current Token</h4>
            <p style={{ margin: 0, fontWeight: "bold" }}>{queueInfo.currentToken || "—"}</p>
          </div>
          <div style={{ background: "#e8f5e9", padding: "18px", borderRadius: "12px" }}>
            <h4 style={{ margin: "0 0 8px" }}>Your Token</h4>
            <p style={{ margin: 0, fontWeight: "bold" }}>{queueInfo.yourToken || "—"}</p>
          </div>
          <div style={{ background: "#f3e5f5", padding: "18px", borderRadius: "12px" }}>
            <h4 style={{ margin: "0 0 8px" }}>Patients Ahead</h4>
            <p style={{ margin: 0, fontWeight: "bold" }}>{queueInfo.patientsAhead}</p>
          </div>
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>Appointment History</h3>
            <button onClick={() => navigate("/queue")} style={{ padding: "8px 14px", border: "none", borderRadius: "8px", background: "#1976d2", color: "white", cursor: "pointer" }}>Track Queue</button>
          </div>

          {appointments.length === 0 ? (
            <p style={{ color: "#666", marginTop: "12px" }}>No appointments yet.</p>
          ) : (
            appointments.map((appointment) => (
              <div key={appointment.id} style={{ background: "#f8fbff", padding: "14px", borderRadius: "10px", marginTop: "12px", border: "1px solid #e0ecff" }}>
                <p><strong>Patient:</strong> {appointment.patientName || appointment.name}</p>
                <p><strong>Disease:</strong> {appointment.disease}</p>
                <p><strong>Status:</strong> {appointment.status || "Waiting"}</p>
                <p><strong>Token:</strong> {appointment.token}</p>
              </div>
            ))
          )}
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", marginBottom: "24px" }}>
          <h3 style={{ marginTop: 0 }}>Latest / Previous Prescriptions</h3>
          {prescriptions.length === 0 ? (
            <p style={{ color: "#666" }}>No prescriptions yet.</p>
          ) : (
            prescriptions.map((prescription) => {
              const alreadyOrdered = orders.some((order) => order.prescriptionId === prescription.id);
              return (
                <div key={prescription.id} style={{ background: "#f8fbff", padding: "14px", borderRadius: "10px", marginTop: "12px", border: "1px solid #e0ecff" }}>
                  <p><strong>Medicine:</strong> {prescription.medicine}</p>
                  <p><strong>Dosage:</strong> {prescription.dosage}</p>
                  <p><strong>Doctor Notes:</strong> {prescription.notes}</p>
                  <button
                    onClick={() => orderMedicine(prescription)}
                    disabled={alreadyOrdered}
                    style={{
                      marginTop: "10px",
                      padding: "8px 14px",
                      background: alreadyOrdered ? "#9e9e9e" : "#4caf50",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      cursor: alreadyOrdered ? "not-allowed" : "pointer"
                    }}
                  >
                    {alreadyOrdered ? "Already Ordered" : "Order Medicine"}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <h3 style={{ marginTop: 0 }}>Medicine Orders</h3>
          {orders.length === 0 ? (
            <p style={{ color: "#666" }}>No orders placed.</p>
          ) : (
            orders.map((order) => {
              const status = order.status || "Pending";
              const cardBackground =
                status === "Delivered"
                  ? "#e8f5e9"
                  : status === "Ready"
                  ? "#fffde7"
                  : "#fff8e1";

              return (
                <div key={order.id} style={{ background: cardBackground, padding: "14px", borderRadius: "10px", marginTop: "12px" }}>
                  <p><strong>Medicine:</strong> {order.medicine}</p>
                  <p><strong>Dosage:</strong> {order.dosage}</p>
                  <p><strong>Status:</strong> {status}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default PatientDashboard;
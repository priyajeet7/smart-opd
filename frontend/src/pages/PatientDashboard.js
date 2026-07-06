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
    <div className="hero-shell">
      <Navbar title="Patient Dashboard" />

      <div className="page-container">
        <div className="page-header">
          <div>
            <p className="page-subtitle">Track your queue, prescriptions, and orders in one place.</p>
            <h1 className="page-title">Hello, Patient</h1>
          </div>
          <button className="btn-secondary" onClick={() => navigate("/booking")} type="button">
            New OPD
          </button>
        </div>

        <div className="info-grid">
          <div className="info-card">
            <strong>Patient ID</strong>
            <p>{patientId || "Loading..."}</p>
          </div>
          <div className="info-card">
            <strong>Current Token</strong>
            <p>{queueInfo.currentToken || "—"}</p>
          </div>
          <div className="info-card">
            <strong>Your Token</strong>
            <p>{queueInfo.yourToken || "—"}</p>
          </div>
          <div className="info-card">
            <strong>Patients Ahead</strong>
            <p>{queueInfo.patientsAhead}</p>
          </div>
        </div>

        <div className="dashboard-grid">
          <section className="dashboard-panel">
            <div className="page-header tight">
              <div>
                <h3 className="subheading">Appointment History</h3>
              </div>
              <button className="btn-secondary" onClick={() => navigate("/queue")} type="button">
                Track Queue
              </button>
            </div>

            {appointments.length === 0 ? (
              <p>No appointments yet.</p>
            ) : (
              appointments.map((appointment) => (
                <div key={appointment.id} className="order-card">
                  <p><strong>Patient:</strong> {appointment.patientName || appointment.name}</p>
                  <p><strong>Disease:</strong> {appointment.disease}</p>
                  <p><strong>Status:</strong> {appointment.status || "Waiting"}</p>
                  <p><strong>Token:</strong> {appointment.token}</p>
                </div>
              ))
            )}
          </section>

          <section className="dashboard-panel">
            <h3 className="subheading">Latest Prescriptions</h3>
            {prescriptions.length === 0 ? (
              <p>No prescriptions yet.</p>
            ) : (
              prescriptions.map((prescription) => {
                const alreadyOrdered = orders.some((order) => order.prescriptionId === prescription.id);
                return (
                  <div key={prescription.id} className="order-card">
                    <p><strong>Medicine:</strong> {prescription.medicine}</p>
                    <p><strong>Dosage:</strong> {prescription.dosage}</p>
                    <p><strong>Doctor Notes:</strong> {prescription.notes}</p>
                    <button
                      onClick={() => orderMedicine(prescription)}
                      disabled={alreadyOrdered}
                      className="btn-secondary"
                      type="button"
                    >
                      {alreadyOrdered ? "Already Ordered" : "Order Medicine"}
                    </button>
                  </div>
                );
              })
            )}
          </section>
        </div>

        <div className="dashboard-panel">
          <h3 className="subheading">Medicine Orders</h3>
          {orders.length === 0 ? (
            <p>No orders placed.</p>
          ) : (
            orders.map((order) => {
              const status = order.status || "Pending";
              return (
                <div key={order.id} className={`order-card ${status === "Delivered" ? "status-delivered" : status === "Ready" ? "status-ready" : "status-pending"}`}>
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

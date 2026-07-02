import { useEffect, useState } from "react";
import { ref, onValue, push, get, update } from "firebase/database";
import { db } from "../firebase";
import Navbar from "../components/Navbar";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [previousPrescriptions, setPreviousPrescriptions] = useState([]);
  const [medicine, setMedicine] = useState("");
  const [dosage, setDosage] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const appointmentsRef = ref(db, "appointments");

    onValue(appointmentsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const today = new Date().toISOString().split("T")[0];
      const todayAppointments = Object.entries(data)
        .map(([id, appointment]) => ({ id, ...appointment }))
        .filter((appointment) => {
          const appointmentDate = appointment.appointmentDate || (appointment.createdAt ? new Date(appointment.createdAt).toISOString().split("T")[0] : "");
          return appointmentDate === today;
        })
        .sort((a, b) => Number(a.token || 0) - Number(b.token || 0));

      setAppointments(todayAppointments);
    });
  }, []);

  const loadPatientPrescriptions = async (patient) => {
    const prescriptionsSnapshot = await get(ref(db, "prescriptions"));
    const data = prescriptionsSnapshot.val() || {};
    const history = Object.entries(data)
      .map(([id, prescription]) => ({ id, ...prescription }))
      .filter((prescription) => prescription.patientId === patient.patientId)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    setPreviousPrescriptions(history);
  };

  const selectPatient = async (patient) => {
    setSelectedPatient(patient);
    await loadPatientPrescriptions(patient);
  };

  const savePrescription = async () => {
    if (!selectedPatient) {
      alert("Select a patient from the queue first");
      return;
    }

    if (!medicine.trim() || !dosage.trim() || !notes.trim()) {
      alert("Please fill all prescription fields");
      return;
    }

    await push(ref(db, "prescriptions"), {
      patientId: selectedPatient.patientId,
      patientName: selectedPatient.patientName || selectedPatient.name,
      patientEmail: selectedPatient.userEmail,
      medicine: medicine.trim(),
      dosage: dosage.trim(),
      notes: notes.trim(),
      status: "Pending",
      createdAt: Date.now()
    });

    alert("Prescription Saved");
    setMedicine("");
    setDosage("");
    setNotes("");
    await loadPatientPrescriptions(selectedPatient);
  };

  const markCompleted = async () => {
    if (!selectedPatient) {
      return;
    }

    await update(ref(db, `appointments/${selectedPatient.id}`), {
      status: "Completed"
    });

    setSelectedPatient({ ...selectedPatient, status: "Completed" });
    alert("Appointment marked as completed");
  };

  return (
    <div style={{ fontFamily: "Arial", background: "#f7fbff", minHeight: "100vh" }}>
      <Navbar title="Doctor Dashboard" />

      <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
        <h2 style={{ color: "#1976d2" }}>Today’s Queue</h2>
        <p style={{ color: "#666" }}>Appointments are automatically sorted by token number.</p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "24px", marginTop: "20px" }}>
          <div style={{ background: "white", padding: "20px", borderRadius: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            <h3>Queue</h3>
            {appointments.length === 0 ? (
              <p>No appointments for today.</p>
            ) : (
              appointments.map((appointment) => (
                <button key={appointment.id} onClick={() => selectPatient(appointment)} style={{ display: "block", width: "100%", textAlign: "left", padding: "12px", marginTop: "10px", border: selectedPatient?.id === appointment.id ? "2px solid #1976d2" : "1px solid #e0ecff", borderRadius: "10px", background: selectedPatient?.id === appointment.id ? "#e8f4ff" : "white", cursor: "pointer" }}>
                  <strong>Token {appointment.token}</strong> - {appointment.patientName || appointment.name}
                  <div style={{ color: "#666", fontSize: "14px" }}>{appointment.disease}</div>
                  <div style={{ color: "#666", fontSize: "14px" }}>Status: {appointment.status || "Waiting"}</div>
                </button>
              ))
            )}
          </div>

          <div style={{ background: "white", padding: "20px", borderRadius: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            {selectedPatient ? (
              <div>
                <h3>Patient Details</h3>
                <p><strong>Name:</strong> {selectedPatient.patientName || selectedPatient.name}</p>
                <p><strong>Age:</strong> {selectedPatient.age}</p>
                <p><strong>Disease:</strong> {selectedPatient.disease}</p>
                <p><strong>Token:</strong> {selectedPatient.token}</p>
                <p><strong>Patient ID:</strong> {selectedPatient.patientId}</p>
                <p><strong>Status:</strong> {selectedPatient.status || "Waiting"}</p>

                <button onClick={markCompleted} style={{ marginTop: "10px", padding: "10px 16px", background: "#4caf50", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>
                  Mark Completed
                </button>

                <div style={{ marginTop: "24px" }}>
                  <h4>Previous Prescriptions</h4>
                  {previousPrescriptions.length === 0 ? (
                    <p>No previous prescriptions.</p>
                  ) : (
                    previousPrescriptions.map((prescription) => (
                      <div key={prescription.id} style={{ background: "#f8fbff", padding: "12px", borderRadius: "10px", marginTop: "10px" }}>
                        <p><strong>Medicine:</strong> {prescription.medicine}</p>
                        <p><strong>Dosage:</strong> {prescription.dosage}</p>
                        <p><strong>Notes:</strong> {prescription.notes}</p>
                      </div>
                    ))
                  )}
                </div>

                <div style={{ marginTop: "24px" }}>
                  <h4>Create New Prescription</h4>
                  <input type="text" placeholder="Medicine" value={medicine} onChange={(e) => setMedicine(e.target.value)} style={{ display: "block", marginTop: "10px", padding: "10px", width: "100%", boxSizing: "border-box" }} />
                  <input type="text" placeholder="Dosage" value={dosage} onChange={(e) => setDosage(e.target.value)} style={{ display: "block", marginTop: "10px", padding: "10px", width: "100%", boxSizing: "border-box" }} />
                  <textarea placeholder="Doctor Notes" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ display: "block", marginTop: "10px", padding: "10px", width: "100%", boxSizing: "border-box", height: "100px" }} />
                  <button onClick={savePrescription} style={{ marginTop: "12px", padding: "10px 16px", background: "#1976d2", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>
                    Save Prescription
                  </button>
                </div>
              </div>
            ) : (
              <p>Select a patient from the queue to see details.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;
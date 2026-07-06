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
    <div className="hero-shell">
      <Navbar title="Doctor Dashboard" />

      <div className="page-container">
        <div className="page-header">
          <div>
            <p className="page-subtitle">Manage today’s queue, review patient details, and create prescriptions quickly.</p>
            <h1 className="page-title">Doctor Control Room</h1>
          </div>
          <div className="status-pill status-live">Live Queue</div>
        </div>

        <div className="dashboard-grid">
          <section className="dashboard-panel">
            <h3 className="subheading">Today’s Appointments</h3>
            {appointments.length === 0 ? (
              <p>No appointments for today.</p>
            ) : (
              <div className="queue-list">
                {appointments.map((appointment) => (
                  <button
                    key={appointment.id}
                    onClick={() => selectPatient(appointment)}
                    className={`queue-item ${selectedPatient?.id === appointment.id ? "selected" : ""}`}
                    type="button"
                  >
                    <strong>Token {appointment.token}</strong>
                    <span className="queue-item-detail">{appointment.patientName || appointment.name}</span>
                    <span className="queue-item-detail">{appointment.disease}</span>
                    <span className="queue-item-detail">Status: {appointment.status || "Waiting"}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="dashboard-panel">
            <h3 className="subheading">Patient & Prescription Panel</h3>
            {selectedPatient ? (
              <>
                <div className="info-grid">
                  <div className="info-card">
                    <strong>Name</strong>
                    <p>{selectedPatient.patientName || selectedPatient.name}</p>
                  </div>
                  <div className="info-card">
                    <strong>Age</strong>
                    <p>{selectedPatient.age}</p>
                  </div>
                  <div className="info-card">
                    <strong>Token</strong>
                    <p>{selectedPatient.token}</p>
                  </div>
                  <div className="info-card">
                    <strong>Status</strong>
                    <p>{selectedPatient.status || "Waiting"}</p>
                  </div>
                </div>

                <div className="form-actions">
                  <button className="btn-secondary" onClick={markCompleted} type="button">
                    Mark Completed
                  </button>
                </div>

                <div className="order-card">
                  <h4>Previous Prescriptions</h4>
                  {previousPrescriptions.length === 0 ? (
                    <p>No previous prescriptions.</p>
                  ) : (
                    previousPrescriptions.map((prescription) => (
                      <div key={prescription.id} className="info-card">
                        <p><strong>Medicine:</strong> {prescription.medicine}</p>
                        <p><strong>Dosage:</strong> {prescription.dosage}</p>
                        <p><strong>Notes:</strong> {prescription.notes}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="order-card">
                  <h4>Create New Prescription</h4>
                  <div className="form-grid">
                    <input
                      type="text"
                      placeholder="Medicine"
                      value={medicine}
                      onChange={(e) => setMedicine(e.target.value)}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="Dosage"
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      className="input-field"
                    />
                    <textarea
                      placeholder="Doctor Notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="textarea-field"
                      rows={4}
                    />
                  </div>
                  <div className="form-actions">
                    <button className="btn-primary" onClick={savePrescription} type="button">
                      Save Prescription
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p>Select a patient from the queue to open the prescription panel.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;

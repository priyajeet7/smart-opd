import { useState } from "react";
import { ref, push } from "firebase/database";
import { db } from "../firebase";
import Navbar from "../components/Navbar";

function PrescriptionPage() {
  const [patientName, setPatientName] = useState("");
  const [medicine, setMedicine] = useState("");
  const [dosage, setDosage] = useState("");
  const [notes, setNotes] = useState("");

  const savePrescription = async () => {
    await push(ref(db, "prescriptions"), {
      patientName,
      medicine,
      dosage,
      notes,
      createdAt: Date.now()
    });

    alert("Prescription Saved Successfully");
    setPatientName("");
    setMedicine("");
    setDosage("");
    setNotes("");
  };

  return (
    <div className="hero-shell">
      <Navbar title="Prescription" />

      <div className="page-container">
        <div className="page-card page-card-wide">
          <div className="page-header">
            <div>
              <p className="page-subtitle">Create a clean digital prescription in seconds.</p>
              <h2 className="section-title">Digital Prescription</h2>
            </div>
          </div>

          <div className="form-grid">
            <input
              type="text"
              placeholder="Patient Name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="input-field"
            />

            <input
              type="text"
              placeholder="Medicine Name"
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
              rows={5}
            />
          </div>

          <div className="form-actions">
            <button className="btn-primary" type="button" onClick={savePrescription}>
              Save Prescription
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PrescriptionPage;

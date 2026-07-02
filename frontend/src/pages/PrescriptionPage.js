import { useState } from "react";
import { ref, push } from "firebase/database";
import { db } from "../firebase";

function PrescriptionPage() {

  const [patientName, setPatientName] = useState("");
  const [medicine, setMedicine] = useState("");
  const [dosage, setDosage] = useState("");
  const [notes, setNotes] = useState("");

  const savePrescription = async () => {

    await push(
      ref(db, "prescriptions"),
      {
        patientName,
        medicine,
        dosage,
        notes,
        createdAt: Date.now()
      }
    );

    alert("Prescription Saved Successfully");

    setPatientName("");
    setMedicine("");
    setDosage("");
    setNotes("");
  };

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Arial"
      }}
    >
      <h1>Digital Prescription</h1>

      <input
        type="text"
        placeholder="Patient Name"
        value={patientName}
        onChange={(e) => setPatientName(e.target.value)}
        style={{
          display: "block",
          marginTop: "20px",
          padding: "10px",
          width: "300px"
        }}
      />

      <input
        type="text"
        placeholder="Medicine Name"
        value={medicine}
        onChange={(e) => setMedicine(e.target.value)}
        style={{
          display: "block",
          marginTop: "15px",
          padding: "10px",
          width: "300px"
        }}
      />

      <input
        type="text"
        placeholder="Dosage"
        value={dosage}
        onChange={(e) => setDosage(e.target.value)}
        style={{
          display: "block",
          marginTop: "15px",
          padding: "10px",
          width: "300px"
        }}
      />

      <textarea
        placeholder="Doctor Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        style={{
          display: "block",
          marginTop: "15px",
          padding: "10px",
          width: "300px",
          height: "100px"
        }}
      />

      <button
        onClick={savePrescription}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          cursor: "pointer"
        }}
      >
        Save Prescription
      </button>
    </div>
  );
}

export default PrescriptionPage;
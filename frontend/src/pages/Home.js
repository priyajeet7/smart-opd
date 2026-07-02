import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
    const navigate = useNavigate();
  return (
    <div>
      <Navbar />

      <div
        style={{
          minHeight: "calc(100vh - 70px)",
          backgroundColor: "#eaf6ff",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Arial"
        }}
      >
        <div
          style={{
            textAlign: "center",
            background: "white",
            padding: "40px",
            borderRadius: "15px",
            boxShadow: "0 0 20px rgba(0,0,0,0.1)"
          }}
        >
          <h1
            style={{
              color: "#0077cc",
              fontSize: "48px"
            }}
          >
            Smart OPD
          </h1>

          <p
            style={{
              fontSize: "20px",
              marginTop: "10px",
              color: "#444"
            }}
          >
            AI Powered Hospital Management System
          </p>

          <button
  onClick={() => navigate("/booking")}
  style={{
    marginTop: "20px",
    padding: "12px 24px",
    backgroundColor: "#0077cc",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer"
  }}
>
  Book Appointment
</button>
        </div>
      </div>
    </div>
  );
}

export default Home;
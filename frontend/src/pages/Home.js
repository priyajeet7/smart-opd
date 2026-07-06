import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="hero-shell">
      <Navbar title="Welcome" />

      <section className="hero-card">
        <div>
          <h1 className="hero-title">Reimagine healthcare with Smart OPD</h1>
          <p className="hero-subtitle">
            Build trust, reduce wait times, and keep every appointment running like a modern healthcare startup.
            Smart OPD delivers a clean patient experience, real-time queue tracking, and beautiful dashboards.
          </p>

          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate("/booking")}>Book Appointment</button>
            <button className="btn-secondary" onClick={() => navigate("/login")}>Go to Login</button>
          </div>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>Fast patient flow</h3>
            <p>Streamline check-ins, token allocation, and queue updates in one polished system.</p>
          </div>
          <div className="feature-card">
            <h3>Data-driven decisions</h3>
            <p>Monitor appointments, prescriptions, and medicine orders with dashboards designed for clarity.</p>
          </div>
          <div className="feature-card">
            <h3>Modern experience</h3>
            <p>Offer your staff and patients a startup-grade interface with clean visuals and smooth interactions.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;

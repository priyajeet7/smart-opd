import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";

function Navbar({ title }) {
  const navigate = useNavigate();

  const logout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="logo-dot" />
        <div className="brand-label">
          <strong>Smart OPD</strong>
          {title && <span className="navbar-badge">{title}</span>}
        </div>
      </div>

      <div className="navbar-actions">
        <button className="navbar-button logout" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
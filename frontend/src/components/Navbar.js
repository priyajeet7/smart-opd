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
    <div
      style={{
        background: "#1976d2",
        color: "white",
        padding: "15px 30px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}
    >
      <h2>{title}</h2>

      <button
        onClick={logout}
        style={{
          padding: "8px 15px",
          cursor: "pointer"
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default Navbar;
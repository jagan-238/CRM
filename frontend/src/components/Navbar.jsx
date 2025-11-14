import { Link } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [user, setUser] = useState(null);

  const nav = {
    background: "#fff",
    padding: "15px 25px",
    display: "flex",
    justifyContent: "space-between",
    borderBottom: "1px solid #ddd",
    marginBottom: "20px",
  };

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsub();
  }, []);

  const logoutBtn = {
    padding: "8px 12px",
    background: "#ff4757",
    color: "#fff",
    borderRadius: "6px",
    cursor: "pointer",
  };

  return (
    <nav style={nav}>
      <h2>CRM</h2>

      {!user ? (
        <div>
          <Link to="/login" style={{ marginRight: "15px" }}>
            Login
          </Link>
          <Link to="/register">Register</Link>
        </div>
      ) : (
        <div>
          <span style={{ marginRight: "15px" }}>{user.email}</span>

          <button style={logoutBtn} onClick={() => signOut(auth)}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

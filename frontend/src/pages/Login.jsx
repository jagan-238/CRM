import { useState } from "react";
import { auth } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const navigate = useNavigate();

  const box = {
    margin: "40px auto",
    padding: "30px",
    width: "350px",
    background: "#fff",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  };

  const input = {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
  };

  const btn = {
    width: "100%",
    padding: "12px",
    background: "#3742fa",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/");   // 👈 Redirect after login  
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div style={box}>
      <h2 style={{ textAlign: "center" }}>Login</h2>

      <form onSubmit={onSubmit}>
        <input
          style={input}
          type="email"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          style={input}
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button style={btn} type="submit">
          Login
        </button>
      </form>

      <p>{msg}</p>
    </div>
  );
}



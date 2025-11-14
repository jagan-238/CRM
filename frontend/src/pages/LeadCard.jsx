import { Link } from "react-router-dom";

export default function LeadCard({ lead }) {
  const card = {
    background: "#fff",
    padding: "18px",
    borderRadius: "12px",
    boxShadow: "0 3px 8px rgba(0,0,0,0.1)",
    marginBottom: "15px",
  };

  const title = {
    fontSize: "18px",
    fontWeight: "bold",
    marginBottom: "8px",
    color: "#2f3542",
  };

  const small = {
    fontSize: "14px",
    color: "#57606f",
    marginBottom: "6px",
  };

  const btn = {
    padding: "8px 12px",
    background: "#3742fa",
    color: "#fff",
    textDecoration: "none",
    borderRadius: "6px",
    fontSize: "14px",
  };

  return (
    <div style={card}>
      <div style={title}>{lead.title}</div>
      <div style={small}>Company: {lead.company || "N/A"}</div>
      <div style={small}>Status: {lead.status}</div>

      <Link to={`/leads/${lead._id}`} style={btn}>
        View Details
      </Link>
    </div>
  );
}

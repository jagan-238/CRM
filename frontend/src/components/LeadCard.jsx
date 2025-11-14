// src/components/LeadCard.jsx
import { Link } from "react-router-dom";

export default function LeadCard({ lead }) {
  const card = { background:"#fff", padding:16, borderRadius:10, boxShadow:"0 2px 8px rgba(0,0,0,0.06)", marginBottom:12 };
  return (
    <div style={card}>
      <div style={{ fontWeight:700, fontSize:18 }}>{lead.title}</div>
      <div style={{ color:"#666" }}>{lead.company}</div>
      <div style={{ marginTop:8 }}>Status: <strong>{lead.status}</strong></div>
      <div style={{ marginTop:8 }}>
        <Link to={`/leads/${lead._id}`} style={{ padding:"8px 12px", background:"#3742fa", color:"#fff", borderRadius:8, textDecoration:"none" }}>View</Link>
      </div>
    </div>
  );
}

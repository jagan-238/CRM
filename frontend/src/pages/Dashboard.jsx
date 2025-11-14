// src/pages/Dashboard.jsx
import { useEffect, useMemo, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { auth } from "../firebase";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [leads, setLeads] = useState([]);
  const user = auth.currentUser;

  useEffect(() => {
    const leadsCol = collection(db, "leads");
    const q = user ? query(leadsCol, where("ownerUid", "==", user.uid), orderBy("updatedAt", "desc")) : query(leadsCol, orderBy("updatedAt", "desc"));
    const unsub = onSnapshot(q, (snap) => setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    return () => unsub && unsub();
  }, [user]);

  const counts = useMemo(() => {
    const total = leads.length;
    const won = leads.filter(l => l.status === "won").length;
    const lost = leads.filter(l => l.status === "lost").length;
    const inprogress = leads.filter(l => ["contacted","qualified","proposal"].includes(l.status)).length;
    return { total, won, lost, inprogress };
  }, [leads]);

  // status distribution for bar chart
  const statusBuckets = useMemo(() => {
    const map = { new:0, contacted:0, qualified:0, proposal:0, won:0, lost:0 };
    leads.forEach(l => { map[l.status || "new"] = (map[l.status || "new"] || 0) + 1; });
    return map;
  }, [leads]);

  // simple SVG bar chart
  const statuses = Object.keys(statusBuckets);
  const maxCount = Math.max(1, ...Object.values(statusBuckets));
  const chartWidth = 440;
  const chartHeight = 160;
  const barGap = 12;
  const barWidth = (chartWidth - (statuses.length - 1) * barGap) / statuses.length;

  const page = { padding: 24 };
  const grid = { display: "grid", gridTemplateColumns: "1fr 420px", gap: 20 };
  const card = { background: "#fff", padding: 16, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" };

  return (
    <div style={page}>
      <h2>Dashboard</h2>

      <div style={{ display: "flex", gap: 16, marginBottom: 18 }}>
        <div style={{ ...card, flex: 1 }}>
          <div style={{ color: "#666" }}>Total Leads</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{counts.total}</div>
        </div>
        <div style={{ ...card, width: 180 }}>
          <div style={{ color: "#666" }}>Won</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#2ed573" }}>{counts.won}</div>
        </div>
        <div style={{ ...card, width: 180 }}>
          <div style={{ color: "#666" }}>In Progress</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#ffa502" }}>{counts.inprogress}</div>
        </div>
        <div style={{ ...card, width: 180 }}>
          <div style={{ color: "#666" }}>Lost</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#ff4757" }}>{counts.lost}</div>
        </div>
      </div>

      <div style={grid}>
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>Status distribution</h3>
          <svg width={chartWidth} height={chartHeight} style={{ display: "block" }}>
            {statuses.map((s, i) => {
              const value = statusBuckets[s] || 0;
              const h = (value / maxCount) * (chartHeight - 30);
              const x = i * (barWidth + barGap);
              const y = chartHeight - h - 20;
              return (
                <g key={s}>
                  <rect x={x} y={y} width={barWidth} height={h} rx="6" ry="6" fill="#3742fa" />
                  <text x={x + barWidth/2} y={chartHeight - 6} fontSize="12" textAnchor="middle">{s}</text>
                  <text x={x + barWidth/2} y={y - 6} fontSize="12" textAnchor="middle">{value}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div style={card}>
          <h3 style={{ marginTop: 0 }}>Quick Links</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Link to="/leads">View Leads</Link>
          </div>
        </div>
      </div>
    </div>
  );
}


// src/components/ActivityItem.jsx
export default function ActivityItem({ activity }) {
  const item = {
    background: "#fff",
    padding: "12px",
    borderRadius: 8,
    boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
    marginBottom: 10
  };
  return (
    <div style={item}>
      <div style={{ fontWeight: 700 }}>{activity.type}</div>
      <div style={{ color: "#444" }}>{activity.body}</div>
      <div style={{ fontSize:12, color:"#888", marginTop:6 }}>{new Date(activity.createdAt).toLocaleString()}</div>
    </div>
  );
}


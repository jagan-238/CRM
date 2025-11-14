// src/pages/LeadDetails.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LeadsService from "../features/leads/LeadsService";
import ActivitiesService from "../features/activities/ActivitiesService";
import { auth } from "../firebase";
import ActivityItem from "../components/ActivityItem";

export default function LeadDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = auth.currentUser;

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title: "", company: "", value: 0, status: "new", tags: "" });

  const [activities, setActivities] = useState([]);
  const [activityForm, setActivityForm] = useState({ type: "note", body: "" });

  useEffect(()=> {
    let unsubActivities;
    (async () => {
      const l = await LeadsService.getLeadById(id);
      setLead(l);
      setForm({
        title: l?.title || "",
        company: l?.company || "",
        value: l?.value || 0,
        status: l?.status || "new",
        tags: (l?.tags || []).join(", ")
      });
      setLoading(false);

      unsubActivities = ActivitiesService.subscribeToActivitiesForLead(id, (items) => {
        setActivities(items);
      });
    })();

    return () => unsubActivities && unsubActivities();
  }, [id]);

  if (loading) return <div style={{ padding: 30 }}>Loading...</div>;
  if (!lead) return <div style={{ padding: 30 }}>Lead not found</div>;

  const onSave = async () => {
    const payload = {
      title: form.title,
      company: form.company,
      value: Number(form.value),
      status: form.status,
      tags: form.tags ? form.tags.split(",").map(t=>t.trim()) : []
    };
    const updated = await LeadsService.updateLead(id, payload);
    setLead(updated);
    setEditing(false);
  };

  const onDelete = async () => {
    if (!confirm("Delete this lead?")) return;
    await LeadsService.deleteLead(id);
    navigate("/leads");
  };

  const onAddActivity = async (e) => {
    e.preventDefault();
    const payload = {
      leadId: id,
      type: activityForm.type,
      body: activityForm.body,
      createdByUid: user?.uid || null
    };
    await ActivitiesService.createActivity(payload);
    setActivityForm({ type: "note", body: "" });
  };

  const container = { padding: 30 };
  const card = { background: "#fff", padding: 20, borderRadius: 12, boxShadow: "0 3px 10px rgba(0,0,0,0.06)", maxWidth: 900 };
  const input = { width: "100%", padding: 10, marginBottom: 8, borderRadius: 6, border: "1px solid #ddd" };
  const btn = { padding: "10px 14px", background: "#3742fa", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" };

  return (
    <div style={container}>
      <div style={card}>
        {!editing ? (
          <>
            <h2 style={{ marginTop: 0 }}>{lead.title}</h2>
            <div>Company: {lead.company}</div>
            <div>Status: {lead.status}</div>
            <div>Value: ₹{lead.value}</div>
            <div>Contact: {lead.contact?.name} ({lead.contact?.email})</div>
            <div style={{ marginTop: 12 }}>
              <button style={{...btn, marginRight: 8}} onClick={() => setEditing(true)}>Edit</button>
              <button style={{...btn, background: "#ff4757"}} onClick={onDelete}>Delete</button>
            </div>
          </>
        ) : (
          <>
            <h3>Edit Lead</h3>
            <input style={input} value={form.title} onChange={(e)=>setForm({...form, title: e.target.value})} />
            <input style={input} value={form.company} onChange={(e)=>setForm({...form, company: e.target.value})} />
            <input style={input} value={form.value} onChange={(e)=>setForm({...form, value: e.target.value})} />
            <select style={{...input}} value={form.status} onChange={(e)=>setForm({...form, status: e.target.value})}>
              <option value="new">new</option><option value="contacted">contacted</option><option value="qualified">qualified</option><option value="proposal">proposal</option><option value="won">won</option><option value="lost">lost</option>
            </select>
            <input style={input} value={form.tags} onChange={(e)=>setForm({...form, tags: e.target.value})} />
            <div>
              <button style={btn} onClick={onSave}>Save</button>
              <button style={{...btn, background: "#999", marginLeft: 8}} onClick={()=>setEditing(false)}>Cancel</button>
            </div>
          </>
        )}
      </div>

      {/* Activities section */}
      <div style={{ marginTop: 20, maxWidth: 900 }}>
        <h3>Activities</h3>
        <form onSubmit={onAddActivity} style={{ marginBottom: 12 }}>
          <select style={{ padding: 8, marginRight: 8 }} value={activityForm.type} onChange={(e)=>setActivityForm({...activityForm, type: e.target.value})}>
            <option value="note">note</option>
            <option value="call">call</option>
            <option value="meeting">meeting</option>
            <option value="email">email</option>
          </select>
          <input style={{ padding: 8, width: "60%", marginRight: 8 }} placeholder="Activity details" value={activityForm.body} onChange={(e)=>setActivityForm({...activityForm, body: e.target.value})} />
          <button style={btn} type="submit">Add Activity</button>
        </form>

        {activities.map(a => <ActivityItem key={a._id} activity={a} />)}
        {activities.length === 0 && <div>No activities yet.</div>}
      </div>
    </div>
  );
}


import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import { fetchActivities, createActivity } from "../features/activities/activitiesSlice";
import ActivityItem from "../components/ActivityItem";

export default function Activities() {
  const dispatch = useDispatch();
  const { leadId } = useParams();
  const { activities, isLoading } = useSelector((state) => state.activities);

  const [form, setForm] = useState({
    type: "note",
    body: "",
    lead: leadId,
  });

  const page = {
    padding: "30px",
    maxWidth: "600px",
  };

  const heading = {
    fontSize: "24px",
    fontWeight: "bold",
    marginBottom: "20px",
    color: "#2f3542",
  };

  const input = {
    width: "100%",
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    marginBottom: "12px",
  };

  const btn = {
    padding: "10px 15px",
    background: "#3742fa",
    border: "none",
    borderRadius: "6px",
    color: "#fff",
    cursor: "pointer",
    marginBottom: "20px",
  };

  useEffect(() => {
    dispatch(fetchActivities(leadId));
  }, [leadId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(createActivity(form));
    setForm({ ...form, body: "" });
  };

  return (
    <div style={page}>
      <div style={heading}>Activities</div>

      {/* ADD ACTIVITY */}
      <form onSubmit={handleSubmit}>
        <select
          style={input}
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option value="note">Note</option>
          <option value="call">Call</option>
          <option value="meeting">Meeting</option>
          <option value="email">Email</option>
        </select>

        <textarea
          style={{ ...input, height: "80px" }}
          placeholder="Activity details..."
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
        />

        <button style={btn} type="submit">
          Add Activity
        </button>
      </form>

      {/* LIST ACTIVITIES */}
      {isLoading && <div>Loading activities...</div>}

      {activities?.map((act) => (
        <ActivityItem key={act._id} activity={act} />
      ))}
    </div>
  );
}

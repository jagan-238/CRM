// src/pages/Leads.jsx
import { useEffect, useMemo, useState } from "react";
import LeadsService from "../features/leads/LeadsService";
import { auth } from "../firebase";
import LeadCard from "../components/LeadCard";
import Pagination from "../components/Pagination";

function useDebounced(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function Leads() {
  const [allLeads, setAllLeads] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const user = auth.currentUser;

  // UI states
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 250);

  const [tagFilter, setTagFilter] = useState(""); // single tag or empty
  const [statusFilter, setStatusFilter] = useState(""); // single status or empty
  const [sortBy, setSortBy] = useState("updatedAt"); // updatedAt | value | title
  const [sortDir, setSortDir] = useState("desc"); // asc | desc

  // pagination
  const [page, setPage] = useState(1);
  const pageSizeOptions = [5, 10, 20];
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const ownerUid = user?.uid || null;
    const unsub = LeadsService.subscribeToLeads(ownerUid, (items) => {
      setAllLeads(items);
      setLoading(false);
    });
    return () => unsub && unsub();
  }, [user]);

  // derive unique tags for filter chips
  const allTags = useMemo(() => {
    const s = new Set();
    allLeads.forEach(l => (l.tags || []).forEach(t => t && s.add(t)));
    return Array.from(s);
  }, [allLeads]);

  // filtered + searched + sorted leads
  const filtered = useMemo(() => {
    let arr = [...allLeads];

    // search
    if (debouncedSearch && debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      arr = arr.filter(l =>
        (l.title || "").toLowerCase().includes(q) ||
        (l.company || "").toLowerCase().includes(q) ||
        (l.contact?.name || "").toLowerCase().includes(q) ||
        (l.contact?.email || "").toLowerCase().includes(q)
      );
    }

    // status filter
    if (statusFilter) {
      arr = arr.filter(l => (l.status || "") === statusFilter);
    }

    // tag filter
    if (tagFilter) {
      arr = arr.filter(l => (l.tags || []).includes(tagFilter));
    }

    // sort
    arr.sort((a, b) => {
      let av = a[sortBy], bv = b[sortBy];
      // nested fields
      if (sortBy === "title") { av = (a.title || "").toLowerCase(); bv = (b.title || "").toLowerCase(); }
      if (sortBy === "value") { av = Number(av || 0); bv = Number(bv || 0); }
      if (sortBy === "updatedAt") { av = Number(a.updatedAt || 0); bv = Number(b.updatedAt || 0); }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return arr;
  }, [allLeads, debouncedSearch, statusFilter, tagFilter, sortBy, sortDir]);

  // pagination slice
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => { if (page > totalPages) setPage(1); }, [totalPages]);
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  // Create form
  const [form, setForm] = useState({
    title: "",
    company: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    value: "",
    status: "new",
    tags: ""
  });

  const container = { padding: 20 };
  const box = { background: "#fff", padding: 16, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", marginBottom: 18, maxWidth: 820 };
  const input = { width: "100%", padding: 10, marginBottom: 8, borderRadius: 6, border: "1px solid #ddd" };
  const btn = { padding: "10px 14px", background: "#3742fa", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" };

  const onCreate = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      company: form.company,
      contact: { name: form.contactName, email: form.contactEmail, phone: form.contactPhone },
      value: Number(form.value) || 0,
      status: form.status,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
      ownerUid: user?.uid || null
    };
    await LeadsService.createLead(payload);
    setForm({ title: "", company: "", contactName: "", contactEmail: "", contactPhone: "", value: "", status: "new", tags: "" });
    setPage(1);
  };

  return (
    <div style={container}>
      <div style={box}>
        <h3 style={{ marginTop: 0 }}>Create Lead</h3>
        <form onSubmit={onCreate}>
          <input style={input} placeholder="Lead title" value={form.title} onChange={(e)=>setForm({...form, title: e.target.value})} />
          <input style={input} placeholder="Company" value={form.company} onChange={(e)=>setForm({...form, company: e.target.value})} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input style={input} placeholder="Contact name" value={form.contactName} onChange={(e)=>setForm({...form, contactName: e.target.value})} />
            <input style={input} placeholder="Contact email" value={form.contactEmail} onChange={(e)=>setForm({...form, contactEmail: e.target.value})} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input style={input} placeholder="Contact phone" value={form.contactPhone} onChange={(e)=>setForm({...form, contactPhone: e.target.value})} />
            <input style={input} placeholder="Value (number)" value={form.value} onChange={(e)=>setForm({...form, value: e.target.value})} />
          </div>
          <input style={input} placeholder="Tags (comma separated)" value={form.tags} onChange={(e)=>setForm({...form, tags: e.target.value})} />

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <select style={{ padding: 8, borderRadius: 6 }} value={form.status} onChange={(e)=>setForm({...form, status: e.target.value})}>
              <option value="new">new</option><option value="contacted">contacted</option><option value="qualified">qualified</option><option value="proposal">proposal</option><option value="won">won</option><option value="lost">lost</option>
            </select>
            <button style={btn} type="submit">Create</button>
          </div>
        </form>
      </div>

      {/* Controls */}
      <div style={{ marginBottom: 12, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <input style={{ ...input, width: 260 }} placeholder="Search leads..." value={search} onChange={(e)=>setSearch(e.target.value)} />
        <select style={{ padding: 8, borderRadius: 6 }} value={statusFilter} onChange={(e)=>{ setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="new">new</option>
          <option value="contacted">contacted</option>
          <option value="qualified">qualified</option>
          <option value="proposal">proposal</option>
          <option value="won">won</option>
          <option value="lost">lost</option>
        </select>

        <select style={{ padding: 8, borderRadius: 6 }} value={sortBy} onChange={(e)=>setSortBy(e.target.value)}>
          <option value="updatedAt">Sort: Recent</option>
          <option value="value">Sort: Value</option>
          <option value="title">Sort: Title</option>
        </select>

        <select style={{ padding: 8, borderRadius: 6 }} value={sortDir} onChange={(e)=>setSortDir(e.target.value)}>
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>

        <div style={{ marginLeft: "auto" }}>
          <label style={{ marginRight: 6 }}>Per page</label>
          <select value={pageSize} onChange={(e)=>{ setPageSize(Number(e.target.value)); setPage(1); }}>
            {pageSizeOptions.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      {/* Tag chips */}
      {allTags.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <strong>Tags:</strong>{" "}
          <button onClick={()=>{ setTagFilter(""); setPage(1); }} style={{ marginRight: 6, padding: "6px 10px", borderRadius: 6, border: "1px solid #ddd", background: tagFilter === "" ? "#3742fa" : "#fff", color: tagFilter === "" ? "#fff" : "#000" }}>All</button>
          {allTags.map(t => (
            <button key={t} onClick={()=>{ setTagFilter(t); setPage(1); }} style={{ marginRight: 6, padding: "6px 10px", borderRadius: 6, border: "1px solid #ddd", background: tagFilter === t ? "#3742fa" : "#fff", color: tagFilter === t ? "#fff" : "#000" }}>
              {t}
            </button>
          ))}
        </div>
      )}

      {/* Leads list */}
      <div>
        {isLoading && <div>Loading leads...</div>}
        {!isLoading && paged.length === 0 && <div>No leads found.</div>}

        {paged.map(l => <LeadCard key={l._id} lead={l} />)}
      </div>

      {/* Pagination */}
      <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
        <Pagination page={page} setPage={setPage} totalPages={totalPages} />
      </div>
    </div>
  );
}



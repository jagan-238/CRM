// src/features/leads/LeadsService.js
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs
} from "firebase/firestore";

const leadsCol = collection(db, "leads");

const LeadsService = {
  // realtime listener: callback receives array of leads
  subscribeToLeads: (ownerUid, callback) => {
    // show all leads for owner OR all leads if ownerUid is null
    let q;
    if (ownerUid) {
      q = query(leadsCol, where("ownerUid", "==", ownerUid), orderBy("updatedAt", "desc"));
    } else {
      q = query(leadsCol, orderBy("updatedAt", "desc"));
    }
    const unsub = onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
      callback(items);
    }, (err) => {
      console.error("Leads subscribe error", err);
      callback([]);
    });
    return unsub;
  },

  createLead: async (data) => {
    const payload = {
      ...data,
      value: data.value ? Number(data.value) : 0,
      status: data.status || "new",
      tags: data.tags || [],
      ownerUid: data.ownerUid || null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const ref = await addDoc(leadsCol, payload);
    return { _id: ref.id, ...payload };
  },

  getLeadById: async (id) => {
    const d = await getDoc(doc(db, "leads", id));
    if (!d.exists()) return null;
    return { _id: d.id, ...d.data() };
  },

  updateLead: async (id, data) => {
    const docRef = doc(db, "leads", id);
    await updateDoc(docRef, { ...data, updatedAt: Date.now() });
    const updated = await getDoc(docRef);
    return { _id: updated.id, ...updated.data() };
  },

  deleteLead: async (id) => {
    await deleteDoc(doc(db, "leads", id));
    return { ok: true };
  },

  // one-off fetch (non-realtime)
  fetchAllLeads: async () => {
    const snap = await getDocs(query(leadsCol, orderBy("updatedAt", "desc")));
    return snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
  }
};

export default LeadsService;

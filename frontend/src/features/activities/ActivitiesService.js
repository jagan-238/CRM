// src/features/activities/ActivitiesService.js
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

const activitiesCol = collection(db, "activities");

const ActivitiesService = {
  subscribeToActivitiesForLead: (leadId, callback) => {
    const q = query(activitiesCol, where("leadId", "==", leadId), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
      callback(items);
    }, (err) => {
      console.error("Activities subscribe error", err);
      callback([]);
    });
    return unsub;
  },

  createActivity: async (payload) => {
    // payload: { leadId, type, title?, body, createdByUid }
    const data = {
      ...payload,
      createdAt: Date.now(),
      completed: false
    };
    const ref = await addDoc(activitiesCol, data);
    return { _id: ref.id, ...data };
  },

  updateActivity: async (id, data) => {
    const ref = doc(db, "activities", id);
    await updateDoc(ref, { ...data });
    const d = await getDoc(ref);
    return { _id: d.id, ...d.data() };
  },

  deleteActivity: async (id) => {
    await deleteDoc(doc(db, "activities", id));
    return { ok: true };
  },

  fetchActivitiesForLeadOnce: async (leadId) => {
    const snap = await getDocs(query(activitiesCol, where("leadId", "==", leadId), orderBy("createdAt", "desc")));
    return snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
  }
};

export default ActivitiesService;

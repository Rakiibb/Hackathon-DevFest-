import { useState, useEffect } from "react";
import { collection, getDocs, query, where, updateDoc, doc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { Link } from "react-router-dom";

export default function SuggestionModeration() {
  const [suggestions, setSuggestions] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

  async function fetchSuggestions() {
    setLoading(true);
    try {
      const q = query(collection(db, "suggestions"), where("status", "==", filter));
      const snap = await getDocs(q);
      const sorted = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setSuggestions(sorted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchSuggestions(); }, [filter]);

  async function handleApprove(suggestion) {
    setActing(suggestion.id);
    try {
      // Publish the actual document
      const { type, data } = suggestion;
      if (type === "service") {
        await addDoc(collection(db, "services"), {
          ...data,
          createdAt: serverTimestamp(),
        });
      } else if (type === "provider") {
        await addDoc(collection(db, "providers"), {
          ...data,
          isVerified: false,
          createdAt: serverTimestamp(),
        });
      }
      await updateDoc(doc(db, "suggestions", suggestion.id), { status: "approved" });
      await fetchSuggestions();
    } catch (err) {
      console.error(err);
    } finally {
      setActing(null);
    }
  }

  async function handleReject(id) {
    setActing(id);
    try {
      await updateDoc(doc(db, "suggestions", id), { status: "rejected" });
      await fetchSuggestions();
    } catch (err) {
      console.error(err);
    } finally {
      setActing(null);
    }
  }

  const statusColor = {
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    approved: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-600 border-red-200",
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <Link to="/admin" className="text-sm text-indigo-600 hover:underline">← Dashboard</Link>
      <h1 className="text-2xl font-bold text-gray-800 mt-1 mb-6">Suggestion Moderation</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {["pending", "approved", "rejected"].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize ${filter === s ? statusColor[s] : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : suggestions.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-sm">No {filter} suggestions.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {suggestions.map((s) => (
            <div key={s.id} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${statusColor[s.status]}`}>{s.status}</span>
                    <span className="text-xs text-gray-400 capitalize">{s.type} suggestion</span>
                  </div>
                  <h3 className="font-semibold text-gray-800">{s.data?.name || "Unnamed"}</h3>
                  {s.data?.description && <p className="text-sm text-gray-500 mt-0.5">{s.data.description}</p>}

                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-400">
                    {s.data?.address && <span>📍 {s.data.address}</span>}
                    {s.data?.phone && <span>📞 {s.data.phone}</span>}
                    <span>Submitted by: {s.userName}</span>
                  </div>
                </div>

                {filter === "pending" && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleApprove(s)}
                      disabled={acting === s.id}
                      className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(s.id)}
                      disabled={acting === s.id}
                      className="bg-red-50 border border-red-200 text-red-600 px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-red-100 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

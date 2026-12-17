import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

export default function UserProfile() {
  const { currentUser, userRole, logout } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserActivity() {
      try {
        const [sugSnap, revSnap] = await Promise.all([
          getDocs(query(collection(db, "suggestions"), where("userId", "==", currentUser.uid))),
          getDocs(query(collection(db, "reviews"), where("userId", "==", currentUser.uid))),
        ]);
        // Sort client-side to avoid needing composite Firestore indexes
        const sortByDate = (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
        setSuggestions(sugSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortByDate));
        setReviews(revSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortByDate));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchUserActivity();
  }, [currentUser]);

  const statusColor = {
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    approved: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-600 border-red-200",
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Profile header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 text-2xl font-bold flex items-center justify-center">
          {currentUser.displayName?.[0]?.toUpperCase() || "?"}
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-800">{currentUser.displayName || "Anonymous"}</h1>
          <p className="text-sm text-gray-500">{currentUser.email}</p>
          <span className={`text-xs px-2 py-0.5 rounded-full border mt-1 inline-block ${userRole === "admin" ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-gray-50 text-gray-600 border-gray-200"}`}>
            {userRole === "admin" ? "🛡️ Admin" : "👤 User"}
          </span>
        </div>
        <button onClick={logout} className="text-sm text-red-500 hover:underline">Logout</button>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <Link to="/favorites" className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-indigo-300 transition-colors">
          <p className="text-2xl mb-1">❤️</p>
          <p className="text-sm font-medium text-gray-700">My Favorites</p>
        </Link>
        <Link to="/submit-provider" className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-indigo-300 transition-colors">
          <p className="text-2xl mb-1">💡</p>
          <p className="text-sm font-medium text-gray-700">Suggest Provider</p>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <>
          {/* My Suggestions */}
          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-800 mb-3">My Suggestions ({suggestions.length})</h2>
            {suggestions.length === 0 ? (
              <p className="text-sm text-gray-400">You haven't submitted any suggestions yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {suggestions.map((s) => (
                  <div key={s.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{s.data?.name || "Unnamed"}</p>
                      <p className="text-xs text-gray-400 capitalize">{s.type} suggestion</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${statusColor[s.status] || ""}`}>
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* My Reviews */}
          <section>
            <h2 className="text-base font-semibold text-gray-800 mb-3">My Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400">You haven't left any reviews yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {reviews.map((r) => (
                  <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center gap-1 mb-1">
                      {[1,2,3,4,5].map((s) => (
                        <span key={s} className={s <= r.rating ? "text-yellow-400" : "text-gray-200"}>★</span>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy, deleteDoc, doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { Link } from "react-router-dom";
import StarRating from "../../components/StarRating";

export default function ReviewModeration() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  async function fetchReviews() {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, "reviews"), orderBy("createdAt", "desc")));
      const reviewData = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // Attach provider names
      const withProviders = await Promise.all(
        reviewData.map(async (r) => {
          if (!r.providerId) return r;
          try {
            const provSnap = await getDoc(doc(db, "providers", r.providerId));
            return { ...r, providerName: provSnap.exists() ? provSnap.data().name : "Unknown" };
          } catch {
            return { ...r, providerName: "Unknown" };
          }
        })
      );
      setReviews(withProviders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchReviews(); }, []);

  async function handleDelete(id) {
    if (!confirm("Delete this review? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await deleteDoc(doc(db, "reviews", id));
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <Link to="/admin" className="text-sm text-indigo-600 hover:underline">← Dashboard</Link>
      <h1 className="text-2xl font-bold text-gray-800 mt-1 mb-6">Review Moderation</h1>
      <p className="text-sm text-gray-500 mb-6">
        All reviews are shown below. Remove any that are spam, abusive, or inappropriate.
      </p>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">⭐</p>
          <p className="text-sm">No reviews submitted yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((r) => {
            const date = r.createdAt?.toDate
              ? r.createdAt.toDate().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
              : "";

            return (
              <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <span className="font-medium text-gray-800 text-sm">{r.userName || "Anonymous"}</span>
                      <StarRating rating={r.rating} size="sm" />
                      {date && <span className="text-xs text-gray-400">{date}</span>}
                    </div>
                    {r.providerName && (
                      <p className="text-xs text-indigo-500 mb-1">
                        <Link to={`/providers/${r.providerId}`} className="hover:underline">
                          📍 {r.providerName}
                        </Link>
                      </p>
                    )}
                    <p className="text-sm text-gray-600">{r.comment}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(r.id)}
                    disabled={deleting === r.id}
                    className="shrink-0 text-sm text-red-500 hover:underline disabled:opacity-50"
                  >
                    {deleting === r.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

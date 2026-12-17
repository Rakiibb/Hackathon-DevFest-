import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  doc, getDoc, collection, query, where, getDocs,
  addDoc, setDoc, deleteDoc, serverTimestamp
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import VerifiedBadge from "../components/VerifiedBadge";
import StarRating from "../components/StarRating";
import ReviewCard from "../components/ReviewCard";

export default function ProviderDetails() {
  const { providerId } = useParams();
  const { currentUser, isUser } = useAuth();

  const [provider, setProvider] = useState(null);
  const [service, setService] = useState(null);
  const [category, setCategory] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);

  // Review form state
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);

  async function fetchData() {
    try {
      const provSnap = await getDoc(doc(db, "providers", providerId));
      if (!provSnap.exists()) return;
      const provData = { id: provSnap.id, ...provSnap.data() };
      setProvider(provData);

      if (provData.serviceId) {
        const svcSnap = await getDoc(doc(db, "services", provData.serviceId));
        if (svcSnap.exists()) setService({ id: svcSnap.id, ...svcSnap.data() });
      }
      if (provData.categoryId) {
        const catSnap = await getDoc(doc(db, "categories", provData.categoryId));
        if (catSnap.exists()) setCategory({ id: catSnap.id, ...catSnap.data() });
      }

      // Reviews - sorted client-side to avoid composite index requirement
      const rQ = query(
        collection(db, "reviews"),
        where("providerId", "==", providerId)
      );
      const rSnap = await getDocs(rQ);
      const reviews = rSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setReviews(reviews.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));

      // Favorites check
      if (currentUser) {
        const favId = `${currentUser.uid}_${providerId}`;
        const favSnap = await getDoc(doc(db, "favorites", favId));
        setIsFavorited(favSnap.exists());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, [providerId, currentUser]);

  async function handleFavorite() {
    if (!currentUser) return;
    const favId = `${currentUser.uid}_${providerId}`;
    const favRef = doc(db, "favorites", favId);
    if (isFavorited) {
      await deleteDoc(favRef);
      setIsFavorited(false);
    } else {
      await setDoc(favRef, {
        userId: currentUser.uid,
        providerId,
        createdAt: serverTimestamp(),
      });
      setIsFavorited(true);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError("");
    if (rating === 0) return setReviewError("Please select a star rating.");
    if (!comment.trim()) return setReviewError("Please write a short review.");

    setSubmitting(true);
    try {
      await addDoc(collection(db, "reviews"), {
        providerId,
        userId: currentUser.uid,
        userName: currentUser.displayName || "Anonymous",
        rating,
        comment: comment.trim(),
        createdAt: serverTimestamp(),
      });
      setRating(0);
      setComment("");
      setReviewSuccess(true);
      await fetchData(); // refresh reviews
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      setReviewError("Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-64 bg-gray-100 rounded-2xl mb-6" />
        <div className="h-8 bg-gray-200 rounded w-64 mb-4" />
        <div className="h-4 bg-gray-100 rounded w-full mb-2" />
        <div className="h-4 bg-gray-100 rounded w-3/4" />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-400">
        <p className="text-5xl mb-4">🔍</p>
        <p>Provider not found.</p>
      </div>
    );
  }

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-400 mb-6 flex gap-1 flex-wrap">
        <Link to="/" className="hover:text-indigo-600">Home</Link>
        {category && <><span>/</span><Link to={`/categories/${category.id}`} className="hover:text-indigo-600">{category.name}</Link></>}
        {service && <><span>/</span><Link to={`/services/${service.id}`} className="hover:text-indigo-600">{service.name}</Link></>}
        <span>/</span>
        <span className="text-gray-600">{provider.name}</span>
      </nav>

      {/* Provider header */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-6">
        {provider.imageUrl && (
          <img src={provider.imageUrl} alt={provider.name} className="w-full h-56 object-cover" />
        )}
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-800">{provider.name}</h1>
                {provider.isVerified && <VerifiedBadge />}
              </div>
              {service && (
                <p className="text-sm text-indigo-500 mt-1">{service.name}</p>
              )}
            </div>

            {isUser && (
              <button
                onClick={handleFavorite}
                className={`flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg border transition-colors ${
                  isFavorited
                    ? "bg-red-50 border-red-200 text-red-500"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {isFavorited ? "❤️ Saved" : "🤍 Save"}
              </button>
            )}
          </div>

          {provider.description && (
            <p className="text-gray-600 text-sm mt-4 leading-relaxed">{provider.description}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
            {provider.address && (
              <span className="flex items-center gap-1">
                📍 {provider.address}
              </span>
            )}
            {provider.phone && (
              <a href={`tel:${provider.phone}`} className="flex items-center gap-1 text-indigo-600 hover:underline">
                📞 {provider.phone}
              </a>
            )}
          </div>

          {avgRating && (
            <div className="flex items-center gap-2 mt-4">
              <StarRating rating={Math.round(Number(avgRating))} />
              <span className="text-sm text-gray-500">{avgRating} out of 5 ({reviews.length} reviews)</span>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="text-sm text-gray-400 mb-4">No reviews yet. Be the first!</p>
        ) : (
          <div className="flex flex-col gap-3 mb-6">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}

        {/* Submit review */}
        {isUser ? (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-medium text-gray-800 mb-4">Leave a Review</h3>

            {reviewSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-2 rounded-lg mb-4">
                Review submitted successfully!
              </div>
            )}
            {reviewError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">
                {reviewError}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Your Rating</label>
                <StarRating rating={rating} onRate={setRating} size="lg" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Your Review</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="self-start bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            <Link to="/login" className="text-indigo-600 hover:underline">Login</Link> to leave a review.
          </p>
        )}
      </div>
    </div>
  );
}

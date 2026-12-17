import { useEffect, useState } from "react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import ProviderCard from "../components/ProviderCard";

export default function Favorites() {
  const { currentUser } = useAuth();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFavorites() {
      try {
        const q = query(
          collection(db, "favorites"),
          where("userId", "==", currentUser.uid)
        );
        const snap = await getDocs(q);
        const providerIds = snap.docs.map((d) => d.data().providerId).filter(Boolean);

        const providerDocs = await Promise.all(
          providerIds.map((id) => getDoc(doc(db, "providers", id)))
        );
        setProviders(
          providerDocs
            .filter((d) => d.exists())
            .map((d) => ({ id: d.id, ...d.data() }))
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchFavorites();
  }, [currentUser]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">My Favorites</h1>
      <p className="text-sm text-gray-500 mb-8">Providers you've saved for quick access.</p>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {!loading && providers.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🤍</p>
          <p>You haven't saved any providers yet.</p>
          <p className="text-sm mt-2">Visit a provider page and click "Save" to add it here.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {providers.map((provider) => (
          <ProviderCard key={provider.id} provider={provider} />
        ))}
      </div>
    </div>
  );
}

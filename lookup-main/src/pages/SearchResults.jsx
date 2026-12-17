import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import ProviderCard from "../components/ProviderCard";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [results, setResults] = useState({ categories: [], services: [], providers: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) return;

    async function search() {
      setLoading(true);
      const q = query.toLowerCase();

      try {
        const [catSnap, svcSnap, provSnap] = await Promise.all([
          getDocs(collection(db, "categories")),
          getDocs(collection(db, "services")),
          getDocs(collection(db, "providers")),
        ]);

        const categories = catSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((c) =>
            c.name?.toLowerCase().includes(q) ||
            c.description?.toLowerCase().includes(q)
          );

        const services = svcSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((s) =>
            s.name?.toLowerCase().includes(q) ||
            s.description?.toLowerCase().includes(q)
          );

        const providers = provSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((p) =>
            p.name?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.address?.toLowerCase().includes(q)
          );

        setResults({ categories, services, providers });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    search();
  }, [query]);

  const total = results.categories.length + results.services.length + results.providers.length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-xl font-bold text-gray-800 mb-1">
        Search results for <span className="text-indigo-600">"{query}"</span>
      </h1>
      <p className="text-sm text-gray-400 mb-8">
        {loading ? "Searching..." : `${total} result${total !== 1 ? "s" : ""} found`}
      </p>

      {!loading && total === 0 && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🔍</p>
          <p>No results found for "{query}".</p>
          <p className="text-sm mt-2">Try a different keyword or browse categories.</p>
          <Link to="/categories" className="text-indigo-600 text-sm mt-4 inline-block hover:underline">
            Browse all categories →
          </Link>
        </div>
      )}

      {/* Categories */}
      {results.categories.length > 0 && (
        <section className="mb-10">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            Categories ({results.categories.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {results.categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categories/${cat.id}`}
                className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 hover:shadow-md hover:border-indigo-300 transition-all"
              >
                <span className="text-2xl">{cat.emoji || "📁"}</span>
                <span className="text-sm font-medium text-gray-700">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Services */}
      {results.services.length > 0 && (
        <section className="mb-10">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            Services ({results.services.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.services.map((svc) => (
              <Link
                key={svc.id}
                to={`/services/${svc.id}`}
                className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-indigo-300 transition-all"
              >
                <h3 className="font-medium text-gray-800">{svc.name}</h3>
                {svc.description && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{svc.description}</p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Providers */}
      {results.providers.length > 0 && (
        <section>
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            Providers ({results.providers.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {results.providers.map((p) => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

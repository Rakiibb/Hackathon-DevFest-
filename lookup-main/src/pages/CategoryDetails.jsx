import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export default function CategoryDetails() {
  const { categoryId } = useParams();
  const [category, setCategory] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch category
        const catSnap = await getDoc(doc(db, "categories", categoryId));
        if (catSnap.exists()) setCategory({ id: catSnap.id, ...catSnap.data() });

        // Fetch services in this category
        const q = query(
          collection(db, "services"),
          where("categoryId", "==", categoryId)
        );
        const snap = await getDocs(q);
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setServices(data.sort((a, b) => a.name.localeCompare(b.name)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [categoryId]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">
        <p className="text-5xl mb-4">🔍</p>
        <p>Category not found.</p>
        <Link to="/categories" className="text-indigo-600 text-sm mt-4 inline-block hover:underline">← Back to Categories</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-400 mb-6 flex gap-1">
        <Link to="/" className="hover:text-indigo-600">Home</Link>
        <span>/</span>
        <Link to="/categories" className="hover:text-indigo-600">Categories</Link>
        <span>/</span>
        <span className="text-gray-600">{category.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <span className="text-5xl">{category.emoji || "📁"}</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{category.name}</h1>
          {category.description && (
            <p className="text-sm text-gray-500 mt-1">{category.description}</p>
          )}
        </div>
      </div>

      {/* Services */}
      <h2 className="text-lg font-semibold text-gray-700 mb-4">
        Services in this category ({services.length})
      </h2>

      {services.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🗂️</p>
          <p className="text-sm">No services listed here yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {services.map((service) => (
            <Link
              key={service.id}
              to={`/services/${service.id}`}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-indigo-300 transition-all"
            >
              <h3 className="font-semibold text-gray-800">{service.name}</h3>
              {service.description && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{service.description}</p>
              )}
              <p className="text-xs text-indigo-500 mt-3">View providers →</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

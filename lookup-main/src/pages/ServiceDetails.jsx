import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import ProviderCard from "../components/ProviderCard";

export default function ServiceDetails() {
  const { serviceId } = useParams();
  const [service, setService] = useState(null);
  const [category, setCategory] = useState(null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const serviceSnap = await getDoc(doc(db, "services", serviceId));
        if (!serviceSnap.exists()) return;

        const serviceData = { id: serviceSnap.id, ...serviceSnap.data() };
        setService(serviceData);

        // Fetch parent category
        if (serviceData.categoryId) {
          const catSnap = await getDoc(doc(db, "categories", serviceData.categoryId));
          if (catSnap.exists()) setCategory({ id: catSnap.id, ...catSnap.data() });
        }

        // Fetch providers for this service
        const q = query(
          collection(db, "providers"),
          where("serviceId", "==", serviceId)
        );
        const snap = await getDocs(q);
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProviders(data.sort((a, b) => a.name.localeCompare(b.name)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [serviceId]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-gray-100 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">
        <p className="text-5xl mb-4">🔍</p>
        <p>Service not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-400 mb-6 flex gap-1 flex-wrap">
        <Link to="/" className="hover:text-indigo-600">Home</Link>
        <span>/</span>
        <Link to="/categories" className="hover:text-indigo-600">Categories</Link>
        {category && (
          <>
            <span>/</span>
            <Link to={`/categories/${category.id}`} className="hover:text-indigo-600">{category.name}</Link>
          </>
        )}
        <span>/</span>
        <span className="text-gray-600">{service.name}</span>
      </nav>

      <h1 className="text-2xl font-bold text-gray-800 mb-2">{service.name}</h1>
      {service.description && (
        <p className="text-sm text-gray-500 mb-8">{service.description}</p>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-700">
          Providers ({providers.length})
        </h2>
        <Link to="/submit-provider" className="text-sm text-indigo-600 hover:underline">
          + Suggest a provider
        </Link>
      </div>

      {providers.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🏢</p>
          <p className="text-sm">No providers listed for this service yet.</p>
          <Link to="/submit-provider" className="text-indigo-600 text-sm mt-2 inline-block hover:underline">
            Be the first to suggest one →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {providers.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} />
          ))}
        </div>
      )}
    </div>
  );
}

import { Link } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";

export default function Categories() {
  const { categories, loading, error } = useCategories();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">All Categories</h1>
      <p className="text-sm text-gray-500 mb-8">Browse services by category to find exactly what you need.</p>

      {loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm">Failed to load categories: {error}</p>
      )}

      {!loading && categories.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">📂</p>
          <p>No categories have been added yet.</p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/categories/${cat.id}`}
            className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col items-center text-center gap-3 hover:shadow-md hover:border-indigo-300 transition-all group"
          >
            <span className="text-4xl group-hover:scale-110 transition-transform">{cat.emoji || "📁"}</span>
            <div>
              <p className="font-semibold text-gray-800 text-sm">{cat.name}</p>
              {cat.description && (
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{cat.description}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

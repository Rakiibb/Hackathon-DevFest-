import { Link } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";
import SearchBar from "../components/SearchBar";

export default function Home() {
  const { categories, loading } = useCategories();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-indigo-600 text-white py-20 px-4">
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-6">
          <h1 className="text-4xl font-bold leading-tight">
            Find any local service, <br className="hidden md:block" />
            fast and reliably.
          </h1>
          <p className="text-indigo-100 text-lg">
            Lookup is a moderated directory of services and professionals — doctors, tutors, repair shops, and more.
          </p>
          <div className="w-full max-w-lg">
            <SearchBar placeholder="Search for a doctor, tutor, repair shop..." />
          </div>
          <div className="flex gap-3 text-sm">
            <Link to="/categories" className="bg-white text-indigo-600 font-medium px-5 py-2 rounded-lg hover:bg-indigo-50 transition-colors">
              Browse Categories
            </Link>
            <Link to="/register" className="border border-white text-white px-5 py-2 rounded-lg hover:bg-indigo-500 transition-colors">
              Join Free
            </Link>
          </div>
        </div>
      </section>

      {/* Categories preview */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Browse by Category</h2>
          <Link to="/categories" className="text-sm text-indigo-600 hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">📂</p>
            <p className="text-sm">No categories yet. An admin will add them soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                to={`/categories/${cat.id}`}
                className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col items-center text-center gap-2 hover:shadow-md hover:border-indigo-300 transition-all"
              >
                <span className="text-3xl">{cat.emoji || "📁"}</span>
                <span className="text-sm font-medium text-gray-700">{cat.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-gray-100 py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-10">How Lookup Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { emoji: "🔍", title: "Search or Browse", desc: "Find what you need by searching keywords or browsing service categories." },
              { emoji: "⭐", title: "Read Reviews", desc: "Check verified ratings and written reviews from real community members." },
              { emoji: "💡", title: "Suggest a Provider", desc: "Know a great local service? Submit it — admins review and publish it." },
            ].map((step) => (
              <div key={step.title} className="flex flex-col items-center gap-3">
                <span className="text-4xl">{step.emoji}</span>
                <h3 className="font-semibold text-gray-800">{step.title}</h3>
                <p className="text-sm text-gray-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-4 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-3">Know a great local service?</h2>
        <p className="text-gray-500 text-sm mb-6">Help the community by suggesting a provider or new service.</p>
        <div className="flex justify-center gap-3">
          <Link to="/submit-provider" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
            Suggest a Provider
          </Link>
          <Link to="/submit-service" className="border border-gray-300 text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            Suggest a Service
          </Link>
        </div>
      </section>
    </div>
  );
}

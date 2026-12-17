import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [stats, setStats] = useState({ categories: 0, services: 0, providers: 0, pending: 0, reviews: 0, users: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [catSnap, svcSnap, provSnap, pendingSnap, revSnap, userSnap] = await Promise.all([
          getDocs(collection(db, "categories")),
          getDocs(collection(db, "services")),
          getDocs(collection(db, "providers")),
          getDocs(query(collection(db, "suggestions"), where("status", "==", "pending"))),
          getDocs(collection(db, "reviews")),
          getDocs(collection(db, "users")),
        ]);
        setStats({
          categories: catSnap.size,
          services: svcSnap.size,
          providers: provSnap.size,
          pending: pendingSnap.size,
          reviews: revSnap.size,
          users: userSnap.size,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const statCards = [
    { label: "Categories", value: stats.categories, link: "/admin/categories", emoji: "📂" },
    { label: "Services", value: stats.services, link: "/admin/services", emoji: "🔧" },
    { label: "Providers", value: stats.providers, link: "/admin/providers", emoji: "🏢" },
    { label: "Pending Suggestions", value: stats.pending, link: "/admin/suggestions", emoji: "⏳", highlight: stats.pending > 0 },
    { label: "Reviews", value: stats.reviews, link: "/admin/reviews", emoji: "⭐" },
    { label: "Users", value: stats.users, link: null, emoji: "👥" },
  ];

  const adminLinks = [
    { label: "Manage Categories", desc: "Add, edit, or delete categories", link: "/admin/categories", emoji: "📂" },
    { label: "Manage Services", desc: "Add, edit, or delete services", link: "/admin/services", emoji: "🔧" },
    { label: "Manage Providers", desc: "Add, edit, verify, or remove providers", link: "/admin/providers", emoji: "🏢" },
    { label: "Suggestion Moderation", desc: "Review and approve community submissions", link: "/admin/suggestions", emoji: "⏳" },
    { label: "Review Moderation", desc: "Monitor and remove inappropriate reviews", link: "/admin/reviews", emoji: "⭐" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Admin Dashboard</h1>
      <p className="text-sm text-gray-500 mb-8">Overview and quick access to all management tools.</p>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        {statCards.map((card) => (
          <div key={card.label} className={`bg-white border rounded-xl p-5 ${card.highlight ? "border-yellow-300 bg-yellow-50" : "border-gray-200"}`}>
            <p className="text-2xl mb-2">{card.emoji}</p>
            <p className="text-2xl font-bold text-gray-800">{loading ? "—" : card.value}</p>
            <p className="text-xs text-gray-500 mt-1">{card.label}</p>
            {card.link && (
              <Link to={card.link} className="text-xs text-indigo-600 hover:underline mt-2 inline-block">
                Manage →
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Quick links */}
      <h2 className="text-base font-semibold text-gray-700 mb-4">Management Sections</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {adminLinks.map((item) => (
          <Link
            key={item.label}
            to={item.link}
            className="bg-white border border-gray-200 rounded-xl p-5 flex items-start gap-3 hover:shadow-md hover:border-indigo-300 transition-all"
          >
            <span className="text-2xl">{item.emoji}</span>
            <div>
              <p className="font-medium text-gray-800">{item.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

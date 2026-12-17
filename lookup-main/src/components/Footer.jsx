import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="text-lg font-bold text-indigo-600">
              🔍 Lookup
            </Link>
            <p className="mt-2 text-sm text-gray-500">
              A centralized, moderated directory for discovering local services and professionals.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Explore</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/categories" className="hover:text-indigo-600">All Categories</Link></li>
              <li><Link to="/search" className="hover:text-indigo-600">Search</Link></li>
              <li><Link to="/submit-provider" className="hover:text-indigo-600">Suggest a Provider</Link></li>
              <li><Link to="/submit-service" className="hover:text-indigo-600">Suggest a Service</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/login" className="hover:text-indigo-600">Login</Link></li>
              <li><Link to="/register" className="hover:text-indigo-600">Register</Link></li>
              <li><Link to="/favorites" className="hover:text-indigo-600">My Favorites</Link></li>
              <li><Link to="/profile" className="hover:text-indigo-600">My Profile</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-4 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Lookup — CSE 324 Project · BAIUST, Cumilla
        </div>
      </div>
    </footer>
  );
}

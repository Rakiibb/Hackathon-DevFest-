import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const { currentUser, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-indigo-600 shrink-0">
          🔍 Lookup
        </Link>

        {/* Search bar - hidden on small screens */}
        <div className="flex-1 hidden md:block">
          <SearchBar />
        </div>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link to="/categories" className="text-sm text-gray-600 hover:text-indigo-600">
            Categories
          </Link>

          {currentUser ? (
            <>
              <Link to="/favorites" className="text-sm text-gray-600 hover:text-indigo-600">
                Favorites
              </Link>
              {isAdmin && (
                <Link to="/admin" className="text-sm text-indigo-600 font-medium hover:underline">
                  Admin
                </Link>
              )}
              <Link to="/profile" className="text-sm text-gray-600 hover:text-indigo-600">
                {currentUser.displayName || "Profile"}
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-indigo-600">
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden ml-auto text-gray-500"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile search */}
      <div className="md:hidden px-4 pb-3">
        <SearchBar />
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 px-4 py-3 flex flex-col gap-3 bg-white">
          <Link to="/categories" className="text-sm text-gray-700" onClick={() => setMenuOpen(false)}>
            Categories
          </Link>
          {currentUser ? (
            <>
              <Link to="/favorites" className="text-sm text-gray-700" onClick={() => setMenuOpen(false)}>
                Favorites
              </Link>
              {isAdmin && (
                <Link to="/admin" className="text-sm text-indigo-600 font-medium" onClick={() => setMenuOpen(false)}>
                  Admin Dashboard
                </Link>
              )}
              <Link to="/profile" className="text-sm text-gray-700" onClick={() => setMenuOpen(false)}>
                Profile
              </Link>
              <button onClick={handleLogout} className="text-sm text-left text-red-500">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-700" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="text-sm text-indigo-600 font-medium" onClick={() => setMenuOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

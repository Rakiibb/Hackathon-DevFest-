import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Public Pages
import Home from "./pages/Home";
import Categories from "./pages/Categories";
import CategoryDetails from "./pages/CategoryDetails";
import ServiceDetails from "./pages/ServiceDetails";
import ProviderDetails from "./pages/ProviderDetails";
import SearchResults from "./pages/SearchResults";
import Login from "./pages/Login";
import Register from "./pages/Register";

// User Pages
import Favorites from "./pages/Favorites";
import SubmitService from "./pages/SubmitService";
import SubmitProvider from "./pages/SubmitProvider";
import UserProfile from "./pages/UserProfile";

// Admin Pages
import Dashboard from "./pages/admin/Dashboard";
import CategoryManagement from "./pages/admin/CategoryManagement";
import ServiceManagement from "./pages/admin/ServiceManagement";
import ProviderManagement from "./pages/admin/ProviderManagement";
import SuggestionModeration from "./pages/admin/SuggestionModeration";
import ReviewModeration from "./pages/admin/ReviewModeration";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/categories/:categoryId" element={<CategoryDetails />} />
          <Route path="/services/:serviceId" element={<ServiceDetails />} />
          <Route path="/providers/:providerId" element={<ProviderDetails />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Logged-in users */}
          <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
          <Route path="/submit-service" element={<ProtectedRoute><SubmitService /></ProtectedRoute>} />
          <Route path="/submit-provider" element={<ProtectedRoute><SubmitProvider /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />

          {/* Admin only */}
          <Route path="/admin" element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/categories" element={<ProtectedRoute adminOnly><CategoryManagement /></ProtectedRoute>} />
          <Route path="/admin/services" element={<ProtectedRoute adminOnly><ServiceManagement /></ProtectedRoute>} />
          <Route path="/admin/providers" element={<ProtectedRoute adminOnly><ProviderManagement /></ProtectedRoute>} />
          <Route path="/admin/suggestions" element={<ProtectedRoute adminOnly><SuggestionModeration /></ProtectedRoute>} />
          <Route path="/admin/reviews" element={<ProtectedRoute adminOnly><ReviewModeration /></ProtectedRoute>} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

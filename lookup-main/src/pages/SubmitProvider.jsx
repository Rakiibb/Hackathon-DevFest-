import { useState, useEffect } from "react";
import { addDoc, collection, serverTimestamp, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { useCategories } from "../hooks/useCategories";

export default function SubmitProvider() {
  const { currentUser } = useAuth();
  const { categories } = useCategories();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Load services when category changes
  useEffect(() => {
    if (!categoryId) { setServices([]); setServiceId(""); return; }
    async function fetchServices() {
      const q = query(
        collection(db, "services"),
        where("categoryId", "==", categoryId)
      );
      const snap = await getDocs(q);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setServices(data.sort((a, b) => a.name.localeCompare(b.name)));
      setServiceId("");
    }
    fetchServices();
  }, [categoryId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!categoryId) return setError("Please select a category.");
    if (!serviceId) return setError("Please select a service.");

    setLoading(true);
    try {
      await addDoc(collection(db, "suggestions"), {
        type: "provider",
        userId: currentUser.uid,
        userName: currentUser.displayName || "Anonymous",
        status: "pending",
        data: {
          name: name.trim(),
          description: description.trim(),
          address: address.trim(),
          phone: phone.trim(),
          imageUrl: imageUrl.trim(),
          categoryId,
          serviceId,
        },
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
      setName(""); setDescription(""); setAddress("");
      setPhone(""); setImageUrl(""); setCategoryId(""); setServiceId("");
    } catch (err) {
      setError("Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Suggest a Provider</h1>
      <p className="text-sm text-gray-500 mb-8">
        Know a great local business or professional? Submit them and an admin will verify and publish the listing.
      </p>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg mb-6">
          ✅ Provider suggestion submitted! It will be reviewed by an admin.
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Provider Name *</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
            placeholder="e.g. City Dental Clinic, Dr. Hasan Rahman"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
            <option value="">Select a category...</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.emoji} {cat.name}</option>
            ))}
          </select>
        </div>

        {services.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service *</label>
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
              <option value="">Select a service...</option>
              {services.map((svc) => (
                <option key={svc.id} value={svc.id}>{svc.name}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of the provider..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. 12 Main Road, Cumilla"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 01711-123456"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (optional)</label>
          <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          <p className="text-xs text-gray-400 mt-1">Paste a direct link to a photo of the provider.</p>
        </div>

        <button type="submit" disabled={loading}
          className="bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          {loading ? "Submitting..." : "Submit Suggestion"}
        </button>
      </form>
    </div>
  );
}

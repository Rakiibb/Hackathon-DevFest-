import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import { Link } from "react-router-dom";
import VerifiedBadge from "../../components/VerifiedBadge";

export default function ProviderManagement() {
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function fetchData() {
    const [provSnap, catSnap, svcSnap] = await Promise.all([
      getDocs(query(collection(db, "providers"), orderBy("name"))),
      getDocs(query(collection(db, "categories"), orderBy("name"))),
      getDocs(query(collection(db, "services"), orderBy("name"))),
    ]);
    setProviders(provSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setServices(svcSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (!categoryId) { setFilteredServices([]); setServiceId(""); return; }
    setFilteredServices(services.filter((s) => s.categoryId === categoryId));
    setServiceId("");
  }, [categoryId, services]);

  function startEdit(p) {
    setEditingId(p.id);
    setName(p.name); setDescription(p.description || "");
    setAddress(p.address || ""); setPhone(p.phone || "");
    setImageUrl(p.imageUrl || ""); setCategoryId(p.categoryId || ""); setServiceId(p.serviceId || "");
  }

  function cancelEdit() {
    setEditingId(null); setName(""); setDescription(""); setAddress("");
    setPhone(""); setImageUrl(""); setCategoryId(""); setServiceId(""); setError("");
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Name is required.");
    if (!categoryId || !serviceId) return setError("Category and service are required.");
    setSaving(true);
    try {
      const data = {
        name: name.trim(), description: description.trim(), address: address.trim(),
        phone: phone.trim(), imageUrl: imageUrl.trim(), categoryId, serviceId,
      };
      if (editingId) {
        await updateDoc(doc(db, "providers", editingId), data);
      } else {
        await addDoc(collection(db, "providers"), { ...data, isVerified: false, createdAt: serverTimestamp() });
      }
      cancelEdit(); await fetchData();
    } catch (err) {
      setError("Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this provider?")) return;
    await deleteDoc(doc(db, "providers", id));
    await fetchData();
  }

  async function toggleVerified(provider) {
    await updateDoc(doc(db, "providers", provider.id), { isVerified: !provider.isVerified });
    await fetchData();
  }

  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));
  const svcMap = Object.fromEntries(services.map((s) => [s.id, s]));

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link to="/admin" className="text-sm text-indigo-600 hover:underline">← Dashboard</Link>
      <h1 className="text-2xl font-bold text-gray-800 mt-1 mb-6">Manage Providers</h1>

      {/* Form */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h2 className="font-semibold text-gray-700 mb-4">{editingId ? "Edit Provider" : "Add New Provider"}</h2>
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Provider name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white">
                <option value="">Select category...</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Service *</label>
              <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white" disabled={!categoryId}>
                <option value="">Select service...</option>
                {filteredServices.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01711-123456"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Provider"}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="border border-gray-300 px-5 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : providers.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No providers yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {providers.map((p) => (
            <div key={p.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-lg object-cover" onError={(e) => e.target.style.display="none"} />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-lg">🏢</div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-800">{p.name}</p>
                    {p.isVerified && <VerifiedBadge />}
                  </div>
                  <p className="text-xs text-gray-400">
                    {catMap[p.categoryId]?.name} › {svcMap[p.serviceId]?.name}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => toggleVerified(p)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${p.isVerified ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
                  {p.isVerified ? "✓ Verified" : "Verify"}
                </button>
                <button onClick={() => startEdit(p)} className="text-sm text-indigo-600 hover:underline">Edit</button>
                <button onClick={() => handleDelete(p.id)} className="text-sm text-red-500 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

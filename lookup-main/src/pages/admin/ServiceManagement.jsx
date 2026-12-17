import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy, query } from "firebase/firestore";
import { db } from "../../firebase";
import { Link } from "react-router-dom";

export default function ServiceManagement() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function fetchData() {
    const [svcSnap, catSnap] = await Promise.all([
      getDocs(query(collection(db, "services"), orderBy("name"))),
      getDocs(query(collection(db, "categories"), orderBy("name"))),
    ]);
    setServices(svcSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function startEdit(svc) {
    setEditingId(svc.id);
    setName(svc.name);
    setDescription(svc.description || "");
    setCategoryId(svc.categoryId || "");
  }

  function cancelEdit() {
    setEditingId(null); setName(""); setDescription(""); setCategoryId(""); setError("");
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Name is required.");
    if (!categoryId) return setError("Please select a category.");
    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "services", editingId), {
          name: name.trim(), description: description.trim(), categoryId,
        });
      } else {
        await addDoc(collection(db, "services"), {
          name: name.trim(), description: description.trim(), categoryId,
          createdAt: serverTimestamp(),
        });
      }
      cancelEdit();
      await fetchData();
    } catch (err) {
      setError("Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this service?")) return;
    await deleteDoc(doc(db, "services", id));
    await fetchData();
  }

  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <Link to="/admin" className="text-sm text-indigo-600 hover:underline">← Dashboard</Link>
      <h1 className="text-2xl font-bold text-gray-800 mt-1 mb-6">Manage Services</h1>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h2 className="font-semibold text-gray-700 mb-4">{editingId ? "Edit Service" : "Add New Service"}</h2>
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Neurologist"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Service"}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="border border-gray-300 px-5 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            )}
          </div>
        </form>
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : services.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No services yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {services.map((svc) => (
            <div key={svc.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-gray-800">{svc.name}</p>
                <p className="text-xs text-gray-400">
                  {catMap[svc.categoryId]?.emoji} {catMap[svc.categoryId]?.name || "Unknown category"}
                  {svc.description && ` · ${svc.description}`}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => startEdit(svc)} className="text-sm text-indigo-600 hover:underline">Edit</button>
                <button onClick={() => handleDelete(svc.id)} className="text-sm text-red-500 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

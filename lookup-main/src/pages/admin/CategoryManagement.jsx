import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy, query } from "firebase/firestore";
import { db } from "../../firebase";
import { Link } from "react-router-dom";

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [emoji, setEmoji] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function fetchCategories() {
    const snap = await getDocs(query(collection(db, "categories"), orderBy("name")));
    setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }

  useEffect(() => { fetchCategories(); }, []);

  function startEdit(cat) {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || "");
    setEmoji(cat.emoji || "");
  }

  function cancelEdit() {
    setEditingId(null);
    setName(""); setDescription(""); setEmoji("");
    setError("");
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Name is required.");
    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "categories", editingId), {
          name: name.trim(), description: description.trim(), emoji: emoji.trim(),
        });
      } else {
        await addDoc(collection(db, "categories"), {
          name: name.trim(), description: description.trim(), emoji: emoji.trim(),
          createdAt: serverTimestamp(),
        });
      }
      cancelEdit();
      await fetchCategories();
    } catch (err) {
      setError("Failed to save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this category? This won't delete its services.")) return;
    await deleteDoc(doc(db, "categories", id));
    await fetchCategories();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-1">
        <Link to="/admin" className="text-sm text-indigo-600 hover:underline">← Dashboard</Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Categories</h1>

      {/* Form */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h2 className="font-semibold text-gray-700 mb-4">{editingId ? "Edit Category" : "Add New Category"}</h2>
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Medical"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Emoji</label>
              <input value={emoji} onChange={(e) => setEmoji(e.target.value)} placeholder="e.g. 🏥"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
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
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Category"}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="border border-gray-300 px-5 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : categories.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No categories yet. Add one above.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{cat.emoji || "📁"}</span>
                <div>
                  <p className="font-medium text-gray-800">{cat.name}</p>
                  {cat.description && <p className="text-xs text-gray-400">{cat.description}</p>}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(cat)} className="text-sm text-indigo-600 hover:underline">Edit</button>
                <button onClick={() => handleDelete(cat.id)} className="text-sm text-red-500 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

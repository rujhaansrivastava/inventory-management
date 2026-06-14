import { useEffect, useState, useCallback } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api/axios";
import Modal from "../components/Modal";
import Toast from "../components/Toast";

const EMPTY = { name: "", sku: "", price: "", quantity: "", description: "" };

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">{label}{required && " *"}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null); // "add" | "edit"
  const [form, setForm]         = useState(EMPTY);
  const [editId, setEditId]     = useState(null);
  const [submitting, setSub]    = useState(false);
  const [toast, setToast]       = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getProducts().then((r) => setProducts(r.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm(EMPTY); setModal("add"); };
  const openEdit = (p) => {
    setForm({ name: p.name, sku: p.sku, price: p.price, quantity: p.quantity, description: p.description || "" });
    setEditId(p.id);
    setModal("edit");
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSub(true);
    const payload = { ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) };
    try {
      if (modal === "add") {
        await createProduct(payload);
        setToast({ message: "Product added successfully", type: "success" });
      } else {
        await updateProduct(editId, payload);
        setToast({ message: "Product updated", type: "success" });
      }
      setModal(null);
      load();
    } catch (err) {
      setToast({ message: err.response?.data?.detail || "Something went wrong", type: "error" });
    } finally {
      setSub(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(id);
      setToast({ message: "Product deleted", type: "success" });
      load();
    } catch (err) {
      setToast({ message: err.response?.data?.detail || "Delete failed", type: "error" });
    }
  };

  return (
    <div className="p-8">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products</h1>
          <p className="text-slate-500 text-sm mt-1">{products.length} product{products.length !== 1 && "s"}</p>
        </div>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          + Add Product
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400 text-sm animate-pulse">Loading...</p>
      ) : products.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-xl p-16 text-center">
          <p className="text-slate-400 text-sm">No products yet.</p>
          <button onClick={openAdd} className="mt-3 text-indigo-600 text-sm font-medium hover:underline">Add your first product →</button>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3">Name</th>
                <th className="text-left px-5 py-3">SKU</th>
                <th className="text-left px-5 py-3">Price</th>
                <th className="text-left px-5 py-3">Stock</th>
                <th className="text-left px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-800">{p.name}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-400 bg-slate-50/50">{p.sku}</td>
                  <td className="px-5 py-3.5 text-slate-700">${parseFloat(p.price).toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      p.quantity === 0       ? "bg-red-100 text-red-600"
                      : p.quantity <= 10    ? "bg-amber-100 text-amber-700"
                      : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {p.quantity} units
                    </span>
                  </td>
                  <td className="px-5 py-3.5 flex gap-3">
                    <button onClick={() => openEdit(p)}          className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold">Edit</button>
                    <button onClick={() => handleDelete(p.id, p.name)} className="text-red-500 hover:text-red-700 text-xs font-semibold">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal === "add" ? "Add New Product" : "Edit Product"} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Product Name" required>
                <input required value={form.name} onChange={set("name")} className={inputCls} placeholder="e.g. Wireless Mouse" />
              </Field>
              <Field label="SKU / Code" required>
                <input required value={form.sku} onChange={set("sku")} className={inputCls} placeholder="e.g. WM-001" />
              </Field>
              <Field label="Price ($)" required>
                <input required type="number" min="0" step="0.01" value={form.price} onChange={set("price")} className={inputCls} placeholder="0.00" />
              </Field>
              <Field label="Quantity" required>
                <input required type="number" min="0" value={form.quantity} onChange={set("quantity")} className={inputCls} placeholder="0" />
              </Field>
            </div>
            <Field label="Description">
              <textarea value={form.description} onChange={set("description")} rows={2} className={inputCls} placeholder="Optional description..." />
            </Field>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium">
                {submitting ? "Saving..." : modal === "add" ? "Add Product" : "Save Changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

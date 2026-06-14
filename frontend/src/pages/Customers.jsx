import { useEffect, useState, useCallback } from "react";
import { getCustomers, createCustomer, deleteCustomer } from "../api/axios";
import Modal from "../components/Modal";
import Toast from "../components/Toast";

const EMPTY = { full_name: "", email: "", phone: "" };
const inputCls = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY);
  const [submitting, setSub]      = useState(false);
  const [toast, setToast]         = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getCustomers().then((r) => setCustomers(r.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSub(true);
    try {
      await createCustomer(form);
      setToast({ message: "Customer added successfully", type: "success" });
      setShowModal(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      setToast({ message: err.response?.data?.detail || "Something went wrong", type: "error" });
    } finally {
      setSub(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete customer "${name}"?`)) return;
    try {
      await deleteCustomer(id);
      setToast({ message: "Customer deleted", type: "success" });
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
          <h1 className="text-2xl font-bold text-slate-800">Customers</h1>
          <p className="text-slate-500 text-sm mt-1">{customers.length} customer{customers.length !== 1 && "s"}</p>
        </div>
        <button onClick={() => { setForm(EMPTY); setShowModal(true); }}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          + Add Customer
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400 text-sm animate-pulse">Loading...</p>
      ) : customers.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-xl p-16 text-center">
          <p className="text-slate-400 text-sm">No customers yet.</p>
          <button onClick={() => setShowModal(true)} className="mt-3 text-indigo-600 text-sm font-medium hover:underline">Add your first customer →</button>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3">Name</th>
                <th className="text-left px-5 py-3">Email</th>
                <th className="text-left px-5 py-3">Phone</th>
                <th className="text-left px-5 py-3">Joined</th>
                <th className="text-left px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-800">{c.full_name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{c.email}</td>
                  <td className="px-5 py-3.5 text-slate-400">{c.phone || "—"}</td>
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{new Date(c.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => handleDelete(c.id, c.full_name)} className="text-red-500 hover:text-red-700 text-xs font-semibold">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title="Add New Customer" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Name *</label>
              <input required value={form.full_name} onChange={set("full_name")} className={inputCls} placeholder="e.g. John Smith" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Email Address *</label>
              <input required type="email" value={form.email} onChange={set("email")} className={inputCls} placeholder="john@example.com" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number</label>
              <input value={form.phone} onChange={set("phone")} className={inputCls} placeholder="+1 234 567 8900" />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium">
                {submitting ? "Saving..." : "Add Customer"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

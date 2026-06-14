import { useEffect, useState, useCallback } from "react";
import { getOrders, createOrder, deleteOrder, getCustomers, getProducts } from "../api/axios";
import Modal from "../components/Modal";
import Toast from "../components/Toast";

const selectCls = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";
const inputCls  = "border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";

const STATUS_COLOR = {
  confirmed: "bg-emerald-100 text-emerald-700",
  pending:   "bg-amber-100 text-amber-700",
  cancelled: "bg-red-100 text-red-600",
};

export default function Orders() {
  const [orders,    setOrders]    = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [detail,    setDetail]    = useState(null);
  const [toast,     setToast]     = useState(null);
  const [submitting, setSub]      = useState(false);

  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([getOrders(), getCustomers(), getProducts()])
      .then(([o, c, p]) => { setOrders(o.data); setCustomers(c.data); setProducts(p.data); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const addItem    = () => setItems((i) => [...i, { product_id: "", quantity: 1 }]);
  const removeItem = (idx) => setItems((i) => i.filter((_, j) => j !== idx));
  const updateItem = (idx, k, v) => setItems((i) => i.map((item, j) => j === idx ? { ...item, [k]: v } : item));

  const estimatedTotal = items.reduce((sum, item) => {
    const p = products.find((x) => x.id === parseInt(item.product_id));
    return p && item.quantity ? sum + p.price * parseInt(item.quantity) : sum;
  }, 0);

  const openModal = () => { setCustomerId(""); setItems([{ product_id: "", quantity: 1 }]); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) return;
    setSub(true);
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: items.map((i) => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })),
      });
      setToast({ message: "Order placed successfully!", type: "success" });
      setShowModal(false);
      load();
    } catch (err) {
      setToast({ message: err.response?.data?.detail || "Failed to create order", type: "error" });
    } finally {
      setSub(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this order? Stock will be restored.")) return;
    try {
      await deleteOrder(id);
      setToast({ message: "Order cancelled. Stock restored.", type: "success" });
      if (detail?.id === id) setDetail(null);
      load();
    } catch (err) {
      setToast({ message: err.response?.data?.detail || "Cancel failed", type: "error" });
    }
  };

  return (
    <div className="p-8">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
          <p className="text-slate-500 text-sm mt-1">{orders.length} order{orders.length !== 1 && "s"}</p>
        </div>
        <button onClick={openModal} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          + New Order
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400 text-sm animate-pulse">Loading...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-xl p-16 text-center">
          <p className="text-slate-400 text-sm">No orders yet.</p>
          <button onClick={openModal} className="mt-3 text-indigo-600 text-sm font-medium hover:underline">Create your first order →</button>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3">Order ID</th>
                <th className="text-left px-5 py-3">Customer</th>
                <th className="text-left px-5 py-3">Items</th>
                <th className="text-left px-5 py-3">Total</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-left px-5 py-3">Date</th>
                <th className="text-left px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-400">#{String(o.id).padStart(4, "0")}</td>
                  <td className="px-5 py-3.5 font-medium text-slate-800">{o.customer?.full_name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{o.items?.length} item{o.items?.length !== 1 && "s"}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">${parseFloat(o.total_amount).toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[o.status] || "bg-slate-100 text-slate-600"}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{new Date(o.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</td>
                  <td className="px-5 py-3.5 flex gap-3">
                    <button onClick={() => setDetail(o)}      className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold">View</button>
                    <button onClick={() => handleCancel(o.id)} className="text-red-500 hover:text-red-700 text-xs font-semibold">Cancel</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Order Modal */}
      {showModal && (
        <Modal title="Create New Order" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Customer *</label>
              <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className={selectCls}>
                <option value="">Select a customer...</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name} · {c.email}</option>)}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-600">Order Items *</label>
                <button type="button" onClick={addItem} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">+ Add item</button>
              </div>
              <div className="space-y-2">
                {items.map((item, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <select required value={item.product_id} onChange={(e) => updateItem(i, "product_id", e.target.value)} className={`flex-1 ${selectCls}`}>
                      <option value="">Select product...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                          {p.name} — ${p.price} (Stock: {p.quantity})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number" min="1" required value={item.quantity}
                      onChange={(e) => updateItem(i, "quantity", e.target.value)}
                      className={`w-20 ${inputCls}`}
                    />
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(i)} className="text-slate-300 hover:text-red-400 text-xl leading-none px-1">×</button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 flex justify-between items-center text-sm">
              <span className="text-slate-500">Estimated Total</span>
              <span className="font-bold text-indigo-700 text-base">${estimatedTotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium">
                {submitting ? "Placing order..." : "Place Order"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Order Detail Modal */}
      {detail && (
        <Modal title={`Order #${String(detail.id).padStart(4, "0")}`} onClose={() => setDetail(null)}>
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-lg p-4">
              <div><p className="text-xs text-slate-400 mb-0.5">Customer</p><p className="font-semibold text-slate-800">{detail.customer?.full_name}</p></div>
              <div><p className="text-xs text-slate-400 mb-0.5">Email</p><p className="text-slate-600">{detail.customer?.email}</p></div>
              <div><p className="text-xs text-slate-400 mb-0.5">Status</p>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLOR[detail.status] || ""}`}>{detail.status}</span>
              </div>
              <div><p className="text-xs text-slate-400 mb-0.5">Date</p><p className="text-slate-600">{new Date(detail.created_at).toLocaleString()}</p></div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Items</p>
              <div className="border border-slate-100 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-slate-400">
                    <tr>
                      <th className="text-left px-4 py-2">Product</th>
                      <th className="text-right px-4 py-2">Qty</th>
                      <th className="text-right px-4 py-2">Unit Price</th>
                      <th className="text-right px-4 py-2">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {detail.items?.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{item.product?.name}</td>
                        <td className="px-4 py-2.5 text-right text-slate-500">{item.quantity}</td>
                        <td className="px-4 py-2.5 text-right text-slate-500">${parseFloat(item.unit_price).toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-700">${(item.quantity * item.unit_price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-between items-center bg-slate-800 text-white rounded-lg px-5 py-3">
              <span className="text-sm font-medium text-slate-300">Total Amount</span>
              <span className="text-xl font-bold">${parseFloat(detail.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

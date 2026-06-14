import { useEffect, useState } from "react";
import { getDashboard } from "../api/axios";

function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard()
      .then((r) => setStats(r.data))
      .catch(() => setError("Could not load dashboard. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-400 text-sm animate-pulse">Loading dashboard...</div>;
  if (error)   return <div className="p-8 text-red-500 text-sm bg-red-50 rounded-xl m-8">{error}</div>;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Live overview of your inventory system</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard label="Total Products"  value={stats.total_products}  icon="◈" color="bg-indigo-50 text-indigo-500" />
        <StatCard label="Total Customers" value={stats.total_customers} icon="◎" color="bg-emerald-50 text-emerald-500" />
        <StatCard label="Total Orders"    value={stats.total_orders}    icon="◫" color="bg-amber-50 text-amber-500" />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <span className="text-red-400">⚠</span> Low Stock Alert
          <span className="text-xs font-normal text-slate-400">(10 units or fewer)</span>
        </h2>

        {stats.low_stock_products.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-sm text-emerald-700">
            ✓ All products are well-stocked.
          </div>
        ) : (
          <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-5 py-3">Product</th>
                  <th className="text-left px-5 py-3">SKU</th>
                  <th className="text-left px-5 py-3">Price</th>
                  <th className="text-left px-5 py-3">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.low_stock_products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-800">{p.name}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-400">{p.sku}</td>
                    <td className="px-5 py-3 text-slate-600">${parseFloat(p.price).toFixed(2)}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.quantity === 0 ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700"
                      }`}>
                        {p.quantity === 0 ? "Out of stock" : `${p.quantity} units`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

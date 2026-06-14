import { NavLink } from "react-router-dom";

const links = [
  { to: "/",          label: "Dashboard", icon: "▦" },
  { to: "/products",  label: "Products",  icon: "◈" },
  { to: "/customers", label: "Customers", icon: "◎" },
  { to: "/orders",    label: "Orders",    icon: "◫" },
];

export default function Sidebar() {
  return (
    <aside className="w-56 bg-slate-900 text-white flex flex-col min-h-screen shrink-0">
      <div className="px-5 py-6 border-b border-slate-700/60">
        <div className="flex items-center gap-2">
          <span className="text-indigo-400 text-xl">⬡</span>
          <div>
            <h1 className="text-sm font-bold tracking-tight">InvenTrack</h1>
            <p className="text-[10px] text-slate-400 mt-0.5">Inventory System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors font-medium ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <span className="text-base w-4 text-center">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-slate-700/60">
        <p className="text-[10px] text-slate-500">v1.0.0 · Production</p>
      </div>
    </aside>
  );
}

import { useEffect } from "react";

const STYLES = {
  success: "bg-emerald-500",
  error:   "bg-red-500",
  warning: "bg-amber-500",
};
const ICONS = { success: "✓", error: "✕", warning: "⚠" };

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-lg text-white shadow-xl text-sm font-medium animate-slide-in ${STYLES[type]}`}>
      <span>{ICONS[type]}</span>
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

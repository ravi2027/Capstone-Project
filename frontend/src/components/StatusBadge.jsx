const STYLE_MAP = {
  Published: "bg-emerald-100 text-emerald-700",
  Confirmed: "bg-emerald-100 text-emerald-700",
  Open: "bg-emerald-100 text-emerald-700",
  Draft: "bg-slate-200 text-slate-700",
  "Filling Fast": "bg-amber-100 text-amber-800",
  Cancelled: "bg-rose-100 text-rose-700",
  Full: "bg-rose-100 text-rose-700",
  Active: "bg-emerald-100 text-emerald-700",
  Inactive: "bg-rose-100 text-rose-700",
};

export default function StatusBadge({ status }) {
  const classes = STYLE_MAP[status] || "bg-slate-100 text-slate-700";
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${classes}`}>
      {status}
    </span>
  );
}

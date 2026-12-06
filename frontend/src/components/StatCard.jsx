export default function StatCard({ label, value, detail, icon: Icon, tone = "emerald" }) {
  const tones = {
    emerald: "bg-emerald-400/10 text-emerald-300",
    blue: "bg-blue-400/10 text-blue-300",
    rose: "bg-rose-400/10 text-rose-300",
    violet: "bg-violet-400/10 text-violet-300"
  };
  return (
    <div className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-white">{value}</p>
          {detail && <p className="mt-2 text-xs text-slate-500">{detail}</p>}
        </div>
        <div className={`rounded-xl p-3 ${tones[tone] || tones.emerald}`}><Icon size={21} /></div>
      </div>
    </div>
  );
}

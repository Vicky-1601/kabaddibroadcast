export default function RankMedal({ index }) {
  if (index === 0) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 border border-amber-400/40 font-bold text-xs">
        <i className="fa-solid fa-crown text-[10px]"></i>
      </span>
    );
  }
  if (index === 1) {
    return <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-300/20 text-slate-200 border border-slate-300/40 font-bold text-xs">2</span>;
  }
  if (index === 2) {
    return <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-600/25 text-orange-300 border border-orange-400/40 font-bold text-xs">3</span>;
  }
  return <span className="inline-flex items-center justify-center w-6 h-6 text-slate-400 font-bold text-xs">{index + 1}</span>;
}

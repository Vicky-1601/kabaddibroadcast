export default function About() {
  const cards = [
    { icon: 'fa-shield-halved', tone: 'bg-electric/15 text-electric', hover: 'hover:border-electric/40', title: 'Full CRUD Controls', body: 'Create, edit, and delete teams, players, tournaments, and matches directly from the secured Admin Dashboard.' },
    { icon: 'fa-bolt', tone: 'bg-royal/15 text-royal', hover: 'hover:border-royal/40', title: 'Auto Standings Engine', body: 'Marking any match Completed instantly recalculates team points, score difference, and playoff qualification.' },
    { icon: 'fa-chart-line', tone: 'bg-gold/15 text-gold', hover: 'hover:border-gold/40', title: 'Live Broadcast Analytics', body: 'Interactive Chart.js visualizations compare top raiders and defenders dynamically as stats evolve.' },
  ];
  return (
    <div className="pro-card p-6 sm:p-10">
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Platform Architecture</span>
      <h2 className="font-display font-black text-4xl uppercase mt-1 mb-3">About <span className="text-electric">KABADDI PRO</span></h2>
      <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-3xl">
        KABADDI PRO is a broadcast-grade Kabaddi Tournament Management System built to streamline league operations, team rosters, player analytics, scheduling, and real-time score updates. Crafted with a deep obsidian-navy aesthetic, glassmorphism depth, and electric cyan highlights for a true live-sports experience.
      </p>
      <div className="grid md:grid-cols-3 gap-5">
        {cards.map((c) => (
          <div key={c.title} className={`bg-obsidian/70 border border-white/10 rounded-2xl p-5 transition ${c.hover}`}>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3 ${c.tone}`}><i className={`fa-solid ${c.icon}`}></i></div>
            <h3 className="font-display font-bold text-xl uppercase mb-1">{c.title}</h3>
            <p className="text-sm text-slate-400">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

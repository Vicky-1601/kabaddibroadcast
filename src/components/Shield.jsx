import { FREE_AGENT, initials } from '../lib/utils.js';

export default function Shield({ team, size = 'w-9 h-9 text-sm' }) {
  const t = team || FREE_AGENT;
  return (
    <span className={`team-shield ${size}`} style={{ background: `linear-gradient(135deg, ${t.color}, #ffffffdd)` }}>
      {initials(t.name)}
    </span>
  );
}

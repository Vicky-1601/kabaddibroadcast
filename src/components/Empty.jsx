export default function Empty({ children, className = '' }) {
  return <div className={`pro-card p-8 text-center text-slate-400 ${className}`}>{children}</div>;
}

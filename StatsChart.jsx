import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { totalPts } from '../lib/utils.js';

export default function StatsChart({ players, limit }) {
  const ref = useRef(null);

  useEffect(() => {
    const top = [...players].sort((a, b) => totalPts(b) - totalPts(a)).slice(0, limit);
    const chart = new Chart(ref.current, {
      type: 'bar',
      data: {
        labels: top.map((p) => p.name),
        datasets: [
          { label: 'Raid Points', data: top.map((p) => p.raidPts), backgroundColor: '#00d2ff', borderRadius: 6, borderSkipped: false },
          { label: 'Tackle Points', data: top.map((p) => p.tacklePts), backgroundColor: '#3b82f6', borderRadius: 6, borderSkipped: false },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#e2e8f0', font: { size: 12, family: 'Inter' }, usePointStyle: true } },
          tooltip: {
            backgroundColor: 'rgba(4, 8, 20, 0.95)',
            borderColor: 'rgba(0, 210, 255, 0.35)',
            borderWidth: 1,
            titleColor: '#00d2ff',
            bodyColor: '#f1f5f9',
          },
        },
        scales: {
          x: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { display: false } },
          y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.06)' } },
        },
      },
    });
    return () => chart.destroy();
  }, [players, limit]);

  return <canvas ref={ref} />;
}

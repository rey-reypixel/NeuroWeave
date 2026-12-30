// frontend/src/components/ui/TeacherDashboard.tsx
import { useEffect, useState } from 'react';
import axios from 'axios';

interface LogEntry {
  topic: string;
  prompt: string;
  confusion_score: number;
  mastery_score: number;
}

const CATEGORIES = [
  { name: 'Softmax', key: 'Softmax' },
  { name: 'Positional Encoding', key: 'Positional' },
  { name: 'QKV Matrices', key: 'QKV' },
];

const toneFor = (score: number) => (score > 7 ? 'var(--red)' : score > 4 ? 'var(--orange)' : 'var(--green)');

export function TeacherDashboard() {
  const [stats, setStats] = useState<LogEntry[]>([]);
  const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/v1/teacher/stats');
        setStats(res.data);
        setLastFetchTime(new Date());
      } catch (e) {
        console.error('Failed to fetch teacher stats', e);
      }
    };
    fetchStats();
    // Live-poll every 5 seconds so the bars move as students ask questions
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleClear = async () => {
    if (!window.confirm('Clear every logged question? This cannot be undone.')) return;
    await axios.post('http://localhost:8000/api/v1/teacher/clear');
    setStats([]);
  };

  const globalConfusion = stats.length
    ? Math.round((stats.reduce((acc, s) => acc + (s.confusion_score || 0), 0) / stats.length) * 10)
    : 0;

  const topicStats = (key: string) => {
    const rows = stats.filter((s) => s.topic.toLowerCase().includes(key.toLowerCase()));
    if (!rows.length) return { avg: 0, count: 0, label: 'No data yet' };
    const avg = rows.reduce((acc, s) => acc + (s.confusion_score || 0), 0) / rows.length;
    return { avg, count: rows.length, label: avg > 7 ? 'High' : avg > 4 ? 'Medium' : 'Low' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="nw-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h2 className="nw-h2">Class vibe check</h2>
          <p className="nw-text-2" style={{ margin: '4px 0 0' }}>
            Overall confusion <b style={{ color: toneFor(globalConfusion / 10) }}>{globalConfusion}%</b> · {stats.length} questions logged
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {globalConfusion > 70 && <span className="nw-badge nw-badge--red">⚠️ High class friction</span>}
          {lastFetchTime && (
            <span className="nw-text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
              <span className="nw-live" /> Live
            </span>
          )}
        </div>
      </div>

      <div className="nw-stat-grid">
        {CATEGORIES.map((cat) => {
          const d = topicStats(cat.key);
          return (
            <div key={cat.name} className="nw-card">
              <h3 className="nw-eyebrow">{cat.name}</h3>
              <p className="nw-stat-value" style={{ color: d.count ? toneFor(d.avg) : 'var(--muted)' }}>
                {d.count ? `${d.label} difficulty` : d.label}
              </p>
              <div className="nw-bar">
                <div style={{ width: `${Math.min(Math.round(d.avg * 10), 100)}%`, background: toneFor(d.avg) }} />
              </div>
              <p className="nw-text-muted" style={{ margin: '10px 0 0', fontSize: 12 }}>
                {Math.round(d.avg * 10)}% confusion index · {d.count} question{d.count === 1 ? '' : 's'}
              </p>
            </div>
          );
        })}
      </div>

      <div className="nw-card nw-card--flush">
        <div className="nw-card-header">
          <h3 className="nw-eyebrow">Live roadblock stream</h3>
          <button className="nw-btn nw-btn--ghost nw-btn--sm" type="button" onClick={handleClear} disabled={!stats.length}>
            Clear all
          </button>
        </div>
        <div className="nw-feed" style={{ padding: 14 }}>
          {!stats.length && <p className="nw-text-muted" style={{ margin: 0, padding: 8 }}>No questions yet. They appear here as students ask the tutor.</p>}
          {stats
            .slice()
            .reverse()
            .map((entry, i) => (
              <div key={i} className="nw-feed-item" style={{ borderLeftColor: toneFor(entry.confusion_score) }}>
                <div style={{ minWidth: 0 }}>
                  <span className="nw-eyebrow" style={{ fontSize: 10, color: 'var(--muted)' }}>{entry.topic}</span>
                  <div style={{ color: 'var(--text)' }}>{entry.prompt || <i className="nw-text-muted">(no prompt text)</i>}</div>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: toneFor(entry.confusion_score), whiteSpace: 'nowrap' }}>
                  {entry.confusion_score}/10
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

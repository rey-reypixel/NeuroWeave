// frontend/src/components/ui/StudentProgress.tsx
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

interface ProgressData {
  topic: string;
  mastery_score: number;
  confusion_score: number;
}

const TOPICS = [
  { name: 'Softmax', key: 'softmax' },
  { name: 'Positional Encoding', key: 'positional' },
  { name: 'QKV Matrices', key: 'qkv' },
];

const colorFor = (level: number) => (level >= 8 ? 'var(--green)' : level >= 5 ? 'var(--accent)' : 'var(--red)');

export function StudentProgress() {
  const [progress, setProgress] = useState<ProgressData[]>([]);
  const [levelUpTopic, setLevelUpTopic] = useState<string | null>(null);
  const celebrated = useRef(new Set<string>());

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/v1/student/progress');
        setProgress(res.data);
      } catch (e) {
        console.error('Failed to fetch student progress', e);
      }
    };
    fetchProgress();
    const interval = setInterval(fetchProgress, 5000);
    return () => clearInterval(interval);
  }, []);

  const levels = TOPICS.map((t) => {
    const rows = progress.filter((p) => p.topic.toLowerCase().includes(t.key));
    const avg = rows.length ? rows.reduce((a, r) => a + (r.mastery_score || 0), 0) / rows.length : 0;
    return { name: t.name, level: Math.round(avg) };
  });

  // Celebrate each topic once, the first time it reaches mastery 8.
  useEffect(() => {
    const hit = levels.find((l) => l.level >= 8 && !celebrated.current.has(l.name));
    if (!hit) return;
    celebrated.current.add(hit.name);
    setLevelUpTopic(hit.name);
    const t = setTimeout(() => setLevelUpTopic(null), 3000);
    return () => clearTimeout(t);
  }, [levels.map((l) => l.level).join(',')]);

  return (
    <section className="nw-card" aria-label="Skill progress">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 className="nw-eyebrow">Your mastery</h2>
        <span className="nw-text-muted" style={{ fontSize: 11 }}>from your questions</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {levels.map((t) => (
          <div key={t.name} className="nw-skill">
            <div className="nw-skill-row">
              <span>{t.name}</span>
              <b>{t.level}/10</b>
            </div>
            <div className="nw-bar">
              <div style={{ width: `${t.level * 10}%`, background: colorFor(t.level) }} />
            </div>
          </div>
        ))}
      </div>
      {levelUpTopic && <div className="nw-toast" role="status">🎯 Level up in {levelUpTopic}!</div>}
    </section>
  );
}

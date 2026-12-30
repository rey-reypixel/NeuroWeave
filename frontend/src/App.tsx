// frontend/src/App.tsx
import { useState, type ReactNode } from 'react';
import { useModelStore } from './store/useModelStore';
import { MatrixVisualizer } from './components/ui/MatrixVisualizer';
import { CopilotChat } from './components/ui/CopilotChat';
import { TransformerInput } from './components/ui/TransformerInput';
import { HeadSelector } from './components/ui/HeadSelector';
import { TeacherDashboard } from './components/ui/TeacherDashboard';
import { StudentProgress } from './components/ui/StudentProgress';
import { Arena } from './components/ui/Arena';

const EXAMPLES = ['the cat sat on the mat', 'I love linear algebra', 'attention is all you need'];

function Step({ n, title, children, desc, last = false }: { n: number; title: string; desc: ReactNode; children: ReactNode; last?: boolean }) {
  return (
    <section className="nw-step">
      <div className="nw-step-rail">
        <div className="nw-step-num">{n}</div>
        {!last && <div className="nw-step-line" />}
      </div>
      <div className="nw-step-body">
        <h3 className="nw-step-title">{title}</h3>
        <p className="nw-step-desc">{desc}</p>
        {children}
      </div>
    </section>
  );
}

function Op({ symbol, label, tone }: { symbol: string; label?: string; tone?: 'red' | 'green' }) {
  return (
    <div className={`nw-op ${tone ? `nw-op--${tone}` : ''}`}>
      <b>{symbol}</b>
      {label && <span>{label}</span>}
    </div>
  );
}

function Lab() {
  const heads = useModelStore((state) => state.heads);
  const activeHeadIndex = useModelStore((state) => state.activeHeadIndex);
  const isLoading = useModelStore((state) => state.isLoading);
  const dimension = useModelStore((state) => state.dimension);
  const calculate = useModelStore((state) => state.calculateAttention);

  const head = heads ? heads[activeHeadIndex] : null;
  const words = head?.tokens.map((t) => t.text);

  return (
    <div className="nw-lab">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
        <TransformerInput />

        {isLoading && !head && (
          <div className="nw-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="nw-text-2" style={{ margin: 0 }}>Running the NumPy tensors…</p>
            <div className="nw-skeleton" />
            <div className="nw-skeleton" style={{ height: 90 }} />
          </div>
        )}

        {!head && !isLoading && (
          <div className="nw-empty">
            <h2 className="nw-h2">See attention happen, one matrix at a time</h2>
            <p className="nw-text-2" style={{ margin: 0, maxWidth: 520 }}>
              Type a sentence and NeuroWeave runs it through one Transformer decoder block: embeddings, Q/K/V, scaled scores,
              causal mask, softmax and the feed-forward layer.
            </p>
            <div className="nw-chip-row">
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" className="nw-chip" onClick={() => calculate(ex)}>
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {head && words && (
          <div className="nw-card" style={{ opacity: isLoading ? 0.5 : 1, transition: 'opacity .2s' }}>
            <div style={{ marginBottom: 24 }}>
              <HeadSelector />
            </div>

            <Step
              n={1}
              title="Embeddings + positional encoding"
              desc={<>Each word becomes a vector of size <code>d = {dimension}</code>. Sine/cosine positional encodings are added so the model knows word order.</>}
            >
              <div className="nw-flow">
                <MatrixVisualizer title="Word embeddings" data={head.embeddings} rowLabels={words} />
                <Op symbol="+" />
                <MatrixVisualizer title="Positional encoding" data={head.positionalEncoding} rowLabels={words} />
              </div>
            </Step>

            <Step
              n={2}
              title="Query, Key and Value"
              desc={<>Each token asks a question (<code>Q</code>), advertises what it contains (<code>K</code>), and carries the information it will pass on (<code>V</code>).</>}
            >
              <div className="nw-flow">
                <MatrixVisualizer title="Query (Q)" data={head.queries} rowLabels={words} />
                <MatrixVisualizer title="Key (K)" data={head.keys} rowLabels={words} />
                <MatrixVisualizer title="Value (V)" data={head.values} rowLabels={words} />
              </div>
            </Step>

            <Step
              n={3}
              title="Scores → causal mask → softmax"
              desc={<>Scores are <code>QKᵀ / √d</code>. The mask sets future positions to <code>−∞</code> so a word can't look ahead, then softmax turns each row into weights that add up to 1.</>}
            >
              <div className="nw-flow">
                <MatrixVisualizer title="Raw scores QKᵀ/√d" data={head.rawScores} rowLabels={words} colLabels={words} />
                <Op symbol="+" label="mask" tone="red" />
                <MatrixVisualizer title="Masked scores" data={head.maskedScores} rowLabels={words} colLabels={words} />
                <Op symbol="→" label="softmax" />
                <MatrixVisualizer title="Attention weights" data={head.attentionWeights} isHeatmap rowLabels={words} colLabels={words} />
              </div>
            </Step>

            <Step
              n={4}
              title="Context vectors + feed-forward"
              desc={<>The weights mix the value vectors into one context vector per word. A two-layer network (expand to <code>4d</code>, ReLU, compress back) then refines each one.</>}
              last
            >
              <div className="nw-flow">
                <MatrixVisualizer title="Context vector" data={head.contextVector} rowLabels={words} />
                <Op symbol="→" label="Linear + ReLU" tone="green" />
                <div className="nw-ffn-box">
                  Hidden layer
                  <br />
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{dimension} × 4 = {dimension * 4}</span>
                </div>
                <Op symbol="→" label="Linear" tone="green" />
                <MatrixVisualizer title="Block output" data={head.finalOutput} rowLabels={words} />
              </div>
            </Step>
          </div>
        )}
      </div>

      <aside className="nw-sidebar">
        <StudentProgress />
        <CopilotChat />
      </aside>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'sandbox' | 'arena'>('sandbox');
  const viewMode = useModelStore((state) => state.viewMode);
  const toggleView = useModelStore((state) => state.toggleView);
  const isTeacher = viewMode === 'teacher';

  return (
    <div className="nw-app">
      <header className="nw-topbar">
        <div className="nw-brand">
          <div className="nw-logo" aria-hidden>N</div>
          <div style={{ minWidth: 0 }}>
            <h1>
              Neuro<span>Weave</span>
            </h1>
            <p>You just want Attention… and maybe a little Socratic AI on the side.</p>
          </div>
        </div>

        <div className="nw-spacer" />

        {!isTeacher && (
          <nav className="nw-seg" aria-label="Mode">
            <button type="button" aria-pressed={activeTab === 'sandbox'} onClick={() => setActiveTab('sandbox')}>
              🧪 Lab
            </button>
            <button type="button" aria-pressed={activeTab === 'arena'} onClick={() => setActiveTab('arena')}>
              ⚔️ Arena
            </button>
          </nav>
        )}

        <button type="button" className="nw-btn nw-btn--ghost" onClick={toggleView}>
          {isTeacher ? '← Back to student view' : 'Teacher analytics'}
        </button>
      </header>

      <main className="nw-main">{isTeacher ? <TeacherDashboard /> : activeTab === 'sandbox' ? <Lab /> : <Arena />}</main>
    </div>
  );
}

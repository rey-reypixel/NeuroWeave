// frontend/src/components/ui/Arena.tsx
import { useState, type ReactNode } from 'react';
import axios from 'axios';
import { MatrixVisualizer } from './MatrixVisualizer';

type GameMode = 'bounty' | 'detective' | 'fixer';
type Verdict = { correct: boolean; message: string } | null;

const GAMES: { id: GameMode; label: string; title: string; goal: string }[] = [
  {
    id: 'bounty',
    label: '🎯 Saturate the Softmax',
    title: 'Saturate the Softmax',
    goal: 'Write a sentence that makes a single word receive more than 95% of the attention weight.',
  },
  {
    id: 'detective',
    label: '🔍 Attention Detective',
    title: 'Attention Detective',
    goal: 'Read the attention weights and work out the hidden sentence behind them.',
  },
  {
    id: 'fixer',
    label: '🛠 Architecture Fixer',
    title: 'Architecture Fixer',
    goal: 'An attention layer is missing a step. Study the broken tensors and diagnose what was left out.',
  },
];

function Result({ verdict, ok, bad }: { verdict: Verdict; ok: string; bad: string }) {
  if (!verdict) return null;
  return (
    <div className={`nw-alert ${verdict.correct ? 'nw-alert--ok' : 'nw-alert--bad'}`} role="status">
      <h4>{verdict.correct ? ok : bad}</h4>
      <p>{verdict.message}</p>
    </div>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="nw-card" style={{ display: 'flex', flexDirection: 'column', gap: 16, background: 'var(--surface-2)' }}>{children}</div>;
}

export function Arena() {
  const [gameMode, setGameMode] = useState<GameMode>('bounty');

  // Bounty
  const [input, setInput] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Detective
  const [blindData, setBlindData] = useState<any>(null);
  const [guess, setGuess] = useState('');
  const [guessResult, setGuessResult] = useState<Verdict>(null);

  // Fixer
  const [fixerData, setFixerData] = useState<any>(null);
  const [fixerSentence, setFixerSentence] = useState('Break the matrix');
  const [diagnosis, setDiagnosis] = useState('');
  const [diagnosisResult, setDiagnosisResult] = useState<Verdict>(null);

  const game = GAMES.find((g) => g.id === gameMode)!;

  const handleSubmit = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/api/v1/arena/submit', { text: input, dimension: 4 });
      setResult(res.data);
    } catch (e) {
      console.error('Arena submission failed', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDetectiveGame = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/v1/arena/detective/start');
      setBlindData(res.data);
      setGuess('');
      setGuessResult(null);
    } catch (e) {
      console.error('Detective game fetch failed', e);
    }
  };

  const submitGuess = async () => {
    if (!guess.trim()) return;
    try {
      const res = await axios.post(`http://localhost:8000/api/v1/arena/detective/guess?guess=${encodeURIComponent(guess)}`);
      setGuessResult(res.data);
    } catch (e) {
      console.error('Failed to submit guess', e);
    }
  };

  const startFixer = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/api/v1/arena/fixer/start?sentence=${encodeURIComponent(fixerSentence)}`);
      setFixerData(res.data);
      setDiagnosis('');
      setDiagnosisResult(null);
    } catch (e) {
      console.error('Failed to start fixer game', e);
    }
  };

  const submitDiagnosis = async () => {
    if (!diagnosis.trim()) return;
    try {
      const res = await axios.post(`http://localhost:8000/api/v1/arena/fixer/diagnose?diagnosis=${encodeURIComponent(diagnosis)}`);
      setDiagnosisResult(res.data);
    } catch (e) {
      console.error('Failed to submit diagnosis', e);
    }
  };

  const onEnter = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') fn();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="nw-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="nw-seg nw-seg--orange" role="group" aria-label="Game" style={{ alignSelf: 'flex-start', flexWrap: 'wrap' }}>
          {GAMES.map((g) => (
            <button key={g.id} type="button" aria-pressed={gameMode === g.id} onClick={() => setGameMode(g.id)}>
              {g.label}
            </button>
          ))}
        </div>
        <div>
          <h2 className="nw-h2">{game.title}</h2>
          <p className="nw-text-2" style={{ margin: '4px 0 0' }}>{game.goal}</p>
        </div>
      </div>

      {gameMode === 'bounty' && (
        <Panel>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="nw-input"
              style={{ flex: 1, minWidth: 240 }}
              type="text"
              placeholder="Enter your sentence…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onEnter(handleSubmit)}
            />
            <button className="nw-btn nw-btn--orange" type="button" onClick={handleSubmit} disabled={isLoading || !input.trim()}>
              {isLoading ? 'Computing…' : 'Submit to Arena'}
            </button>
          </div>

          {result && (
            <div className={`nw-alert ${result.won ? 'nw-alert--ok' : 'nw-alert--info'}`} role="status">
              <h4>{result.won ? '🎯 Bounty claimed!' : '⚔️ Not yet — keep pushing'}</h4>
              <p>{result.message}</p>
              <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>
                Max attention: {(result.max_attention * 100).toFixed(1)}% <span className="nw-text-muted">/ 95% needed</span>
              </p>
              <div className="nw-bar" style={{ marginTop: 6 }}>
                <div style={{ width: `${Math.min(result.max_attention * 100, 100)}%`, background: result.won ? 'var(--green)' : 'var(--orange)' }} />
              </div>
            </div>
          )}

          {result?.tensors?.attention_weights ? (
            <MatrixVisualizer
              title="Attention weights"
              data={result.tensors.attention_weights}
              rowLabels={input.split(/\s+/).filter(Boolean)}
              colLabels={input.split(/\s+/).filter(Boolean)}
              isHeatmap
            />
          ) : (
            <p className="nw-text-muted" style={{ margin: 0 }}>Submit a sentence to see its attention weights.</p>
          )}
        </Panel>
      )}

      {gameMode === 'detective' && (
        <Panel>
          <div>
            <button className="nw-btn nw-btn--orange" type="button" onClick={fetchDetectiveGame}>
              {blindData ? 'New puzzle' : 'Start a puzzle'}
            </button>
          </div>

          {blindData && (
            <>
              <div className="nw-alert nw-alert--info">
                <h4>Clue</h4>
                <p>{blindData.hint}</p>
              </div>
              <MatrixVisualizer
                title="Attention weights"
                data={blindData.attention_weights}
                rowLabels={blindData.labels}
                colLabels={blindData.labels}
                isHeatmap
              />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <input
                  className="nw-input"
                  style={{ flex: 1, minWidth: 240 }}
                  type="text"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  onKeyDown={onEnter(submitGuess)}
                  placeholder="Guess the exact sentence…"
                />
                <button className="nw-btn nw-btn--orange" type="button" onClick={submitGuess} disabled={!guess.trim()}>
                  Submit guess
                </button>
              </div>
              <Result verdict={guessResult} ok="🎯 Bounty claimed!" bad="❌ Not quite" />
            </>
          )}
        </Panel>
      )}

      {gameMode === 'fixer' && (
        <Panel>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="nw-input"
              style={{ flex: 1, minWidth: 240 }}
              type="text"
              value={fixerSentence}
              onChange={(e) => setFixerSentence(e.target.value)}
              onKeyDown={onEnter(startFixer)}
              placeholder="Sentence to run through the broken layer…"
            />
            <button className="nw-btn nw-btn--danger" type="button" onClick={startFixer}>
              Deploy bugged code
            </button>
          </div>

          {fixerData && (
            <>
              <div className="nw-alert nw-alert--bad">
                <h4>System alert: {fixerData.message}</h4>
                <p>
                  <strong style={{ color: 'var(--text)' }}>Hint:</strong> {fixerData.hint}
                </p>
              </div>
              <MatrixVisualizer
                title="Bugged attention weights"
                data={fixerData.tensors.attention_weights}
                rowLabels={fixerData.tensors.raw_scores.map((_: unknown, i: number) => `t${i + 1}`)}
                colLabels={fixerData.tensors.raw_scores.map((_: unknown, i: number) => `t${i + 1}`)}
                isHeatmap
              />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <input
                  className="nw-input"
                  style={{ flex: 1, minWidth: 240 }}
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  onKeyDown={onEnter(submitDiagnosis)}
                  placeholder="e.g. “You forgot to apply the causal mask”"
                />
                <button className="nw-btn nw-btn--primary" type="button" onClick={submitDiagnosis} disabled={!diagnosis.trim()}>
                  Push fix
                </button>
              </div>
              <Result verdict={diagnosisResult} ok="🎯 Diagnosis confirmed!" bad="❌ That's not the bug" />
            </>
          )}
        </Panel>
      )}
    </div>
  );
}

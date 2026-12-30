// frontend/src/components/ui/TransformerInput.tsx
import { useModelStore } from '../../store/useModelStore';

export function TransformerInput() {
  const text = useModelStore((state) => state.sentence);
  const setText = useModelStore((state) => state.setSentence);
  const calculate = useModelStore((state) => state.calculateAttention);
  const isLoading = useModelStore((state) => state.isLoading);
  const dimension = useModelStore((state) => state.dimension);
  const setDimension = useModelStore((state) => state.setDimension);

  const handleRun = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (text.trim()) calculate(text);
  };

  return (
    <form className="nw-card nw-toolbar" onSubmit={handleRun}>
      <input
        className="nw-input nw-input--lg"
        type="text"
        placeholder="Type a sentence, e.g. “the cat sat on the mat”"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Sentence to run through the Transformer"
      />
      <div className="nw-dim">
        <label htmlFor="nw-dim">
          Embedding size <b>d = {dimension}</b>
        </label>
        <input
          id="nw-dim"
          className="nw-range"
          type="range"
          min="2"
          max="12"
          step="2"
          value={dimension}
          onChange={(e) => setDimension(Number(e.target.value))}
        />
      </div>
      <button className="nw-btn nw-btn--primary" type="submit" disabled={isLoading || !text.trim()} style={{ height: 46, padding: '0 22px' }}>
        {isLoading ? 'Computing…' : 'Run tensors →'}
      </button>
    </form>
  );
}

// frontend/src/components/ui/HeadSelector.tsx
import { useModelStore } from '../../store/useModelStore';

export function HeadSelector() {
  const heads = useModelStore((state) => state.heads);
  const activeHeadIndex = useModelStore((state) => state.activeHeadIndex);
  const setActiveHead = useModelStore((state) => state.setActiveHead);

  if (!heads) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <span className="nw-eyebrow">Attention head</span>
      <div className="nw-seg nw-seg--accent" role="group" aria-label="Attention head">
        {heads.map((_, index) => (
          <button key={index} type="button" aria-pressed={index === activeHeadIndex} onClick={() => setActiveHead(index)}>
            Head {index + 1}
          </button>
        ))}
      </div>
      <span className="nw-text-muted" style={{ fontSize: 12 }}>
        Each head has its own Q, K and V weights, so each learns a different attention pattern.
      </span>
    </div>
  );
}

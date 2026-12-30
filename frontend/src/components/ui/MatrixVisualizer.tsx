// frontend/src/components/ui/MatrixVisualizer.tsx
import { Matrix } from '../../types/transformer';

interface Props {
  title: string;
  data: Matrix;
  isHeatmap?: boolean;
  rowLabels?: string[]; // Words on the left
  colLabels?: string[]; // Words on the top
}

// Heatmaps (attention weights, 0..1) fade from the surface into cyan.
// Every other matrix is signed, so it uses a blue/red diverging scale
// scaled to its own largest absolute value.
// The backend sends masked (future) positions as -999.
const isMasked = (val: number) => !Number.isFinite(val) || val <= -999;

function cellStyle(val: number, isHeatmap: boolean, maxAbs: number) {
  if (isMasked(val)) {
    // -inf from the causal mask
    return { background: 'rgba(247, 118, 142, 0.08)', color: 'var(--red)' };
  }
  if (isHeatmap) {
    const a = Math.min(Math.max(val, 0), 1);
    return {
      background: `rgba(125, 207, 255, ${0.06 + a * 0.84})`,
      color: a > 0.55 ? '#0b0c12' : 'var(--text-2)',
      fontWeight: a > 0.55 ? 700 : 500,
    };
  }
  const t = maxAbs > 0 ? Math.min(Math.abs(val) / maxAbs, 1) : 0;
  const rgb = val >= 0 ? '122, 162, 247' : '247, 118, 142';
  return {
    background: `rgba(${rgb}, ${0.05 + t * 0.4})`,
    color: t > 0.6 ? 'var(--text)' : 'var(--text-2)',
  };
}

function format(val: number) {
  if (isMasked(val)) return '−∞';
  return val.toFixed(2);
}

export function MatrixVisualizer({ title, data, isHeatmap = false, rowLabels, colLabels }: Props) {
  const rows = data.length;
  const cols = rows ? data[0].length : 0;
  const finite = data.flat().filter((v) => !isMasked(v));
  const maxAbs = finite.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

  const template = `${rowLabels ? 'auto ' : ''}repeat(${cols}, 46px)`;

  return (
    <div className="nw-matrix">
      <div className="nw-matrix-title">
        <h3 className="nw-eyebrow">{title}</h3>
        <small>{rows}×{cols}</small>
      </div>

      <div className="nw-matrix-grid" style={{ gridTemplateColumns: template }}>
        {colLabels && (
          <>
            {rowLabels && <div />}
            {colLabels.map((label, i) => (
              <div key={`col-${i}`} className="nw-matrix-label nw-matrix-label--col" title={label}>
                {label}
              </div>
            ))}
          </>
        )}

        {data.map((row, r) => (
          <div key={`row-${r}`} style={{ display: 'contents' }}>
            {rowLabels && (
              <div className="nw-matrix-label nw-matrix-label--row" title={rowLabels[r]}>
                {rowLabels[r]}
              </div>
            )}
            {row.map((val, c) => (
              <div
                key={`cell-${r}-${c}`}
                className="nw-cell matrix-data"
                style={cellStyle(val, isHeatmap, maxAbs)}
                title={`${rowLabels?.[r] ?? `row ${r}`} → ${colLabels?.[c] ?? `col ${c}`}: ${val}`}
              >
                {format(val)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

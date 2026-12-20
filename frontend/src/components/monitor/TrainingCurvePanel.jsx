import { useState } from 'react';

function InteractiveLineChart({ title, seriesList, points, yMin, yMax }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const W = 580;
  const H = 250;
  const padL = 48;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const steps = points.map((p) => Number(p.step));
  const minStep = Math.min(...steps);
  const maxStep = Math.max(...steps);
  const stepSpan = maxStep - minStep || 1;
  const ySpan = yMax - yMin || 1;

  const sx = (s) => padL + ((s - minStep) / stepSpan) * plotW;
  const sy = (v) => padT + (1 - (v - yMin) / ySpan) * plotH;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * ySpan);
  const activePoint = hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clampedX = Math.max(padL, Math.min(W - padR, relX));
    const targetStep = minStep + ((clampedX - padL) / plotW) * stepSpan;

    let closest = 0;
    let bestDiff = Infinity;
    points.forEach((p, idx) => {
      const d = Math.abs(Number(p.step) - targetStep);
      if (d < bestDiff) {
        bestDiff = d;
        closest = idx;
      }
    });
    setHoverIdx(closest);
  };

  return (
    <div className="rounded-[28px] bg-[#F4F0E4] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#1A1915]">
          {title}
        </h4>
        <div className="flex flex-wrap gap-3.5">
          {seriesList.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-xs text-[#3F3D36]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {activePoint && (
        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-white px-4 py-2.5 font-mono text-xs">
          <span className="font-semibold text-[#9A6700]">Step {activePoint.step}</span>
          {activePoint.epoch !== undefined && (
            <span className="text-[#6B675C]">Epoch {activePoint.epoch}</span>
          )}
          {seriesList.map((s) =>
            activePoint[s.key] !== undefined ? (
              <span key={s.key} style={{ color: s.color }} className="font-semibold">
                {s.label}: {Number(activePoint[s.key]).toFixed(4)}
              </span>
            ) : null
          )}
        </div>
      )}

      <div className="mt-4 rounded-2xl bg-white p-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {ticks.map((tv) => {
            const y = sy(tv);
            return (
              <g key={tv}>
                <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#E7E2D5" strokeDasharray="3 3" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#6B675C"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {tv.toFixed(2)}
                </text>
              </g>
            );
          })}

          {activePoint && (
            <line
              x1={sx(Number(activePoint.step))}
              x2={sx(Number(activePoint.step))}
              y1={padT}
              y2={H - padB}
              stroke="#C98A04"
              strokeOpacity="0.45"
              strokeDasharray="4 4"
            />
          )}

          {seriesList.map((s) => {
            const valid = points.filter((p) => p[s.key] !== undefined && p[s.key] !== null);
            if (valid.length === 0) return null;
            const polylinePts = valid
              .map((p) => `${sx(Number(p.step))},${sy(Number(p[s.key]))}`)
              .join(' ');
            const activeVal = activePoint?.[s.key];
            return (
              <g key={s.key}>
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  points={polylinePts}
                />
                {activeVal !== undefined && activeVal !== null && (
                  <circle
                    cx={sx(Number(activePoint.step))}
                    cy={sy(Number(activeVal))}
                    r="5.5"
                    fill={s.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}

          <text x={padL} y={H - 10} fontSize="10" fill="#6B675C" fontFamily="JetBrains Mono, monospace">
            Step {minStep}
          </text>
          <text
            x={W - padR}
            y={H - 10}
            textAnchor="end"
            fontSize="10"
            fill="#6B675C"
            fontFamily="JetBrains Mono, monospace"
          >
            Step {maxStep}
          </text>
        </svg>
      </div>
    </div>
  );
}

export default function TrainingCurvePanel({ metricsSeries = [] }) {
  const stepSeries = metricsSeries.filter(
    (m) => m.step !== undefined && m.loss !== undefined
  );
  if (stepSeries.length < 2) return null;

  const losses = stepSeries.flatMap((p) =>
    [p.loss, p.loss_dim_768, p.loss_dim_64].filter((v) => typeof v === 'number')
  );
  const maxLoss = Math.ceil(Math.max(...losses, 1) * 10) / 10;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <InteractiveLineChart
        title="Matryoshka InfoNCE Loss"
        points={stepSeries}
        yMin={0}
        yMax={maxLoss}
        seriesList={[
          { key: 'loss', label: 'Mean Loss', color: '#1A1915' },
          { key: 'loss_dim_768', label: '768d', color: '#C98A04' },
          { key: 'loss_dim_64', label: '64d', color: '#0F766E' },
        ]}
      />

      <InteractiveLineChart
        title="Positive vs. Negative Separation"
        points={stepSeries}
        yMin={0}
        yMax={1}
        seriesList={[
          { key: 'mean_pos_sim', label: 'Pos Cosine', color: '#C98A04' },
          { key: 'mean_neg_sim', label: 'Neg Cosine', color: '#6B675C' },
          { key: 'in_batch_accuracy', label: 'Batch Acc', color: '#1D4ED8' },
        ]}
      />
    </div>
  );
}

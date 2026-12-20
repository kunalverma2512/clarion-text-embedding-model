import { useState } from 'react';

const DIMS_ORDER = [768, 512, 256, 128, 64];
const SAVINGS_MAP = { 768: '1×', 512: '1.5×', 256: '3×', 128: '6×', 64: '12×' };

const SERIES = [
  { key: 'recall@10', label: 'Recall@10', color: '#C98A04' },
  { key: 'sts_spearman', label: 'STS-B Spearman', color: '#1A1915' },
  { key: 'ndcg@10', label: 'NDCG@10', color: '#0F766E' },
  { key: 'anisotropy', label: 'Anisotropy (lower = better)', color: '#C2593F' },
];

export default function MatryoshkaCurveSection({ perDim = {} }) {
  const rows = DIMS_ORDER.map((d) => perDim[String(d)]).filter(Boolean);
  const [activeIdx, setActiveIdx] = useState(0);

  if (rows.length === 0) return null;
  const current = rows[activeIdx] || rows[0];

  const W = 720;
  const H = 280;
  const padL = 50;
  const padR = 28;
  const padT = 26;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xPos = (idx) =>
    padL + (rows.length === 1 ? plotW / 2 : (idx / (rows.length - 1)) * plotW);
  const yPos = (val) => padT + (1 - Math.max(0, Math.min(1, val))) * plotH;

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-[#F4F0E4] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#1A1915]">
              How well does one model hold up as it shrinks?
            </h3>
            <p className="mt-1 text-xs text-[#6B675C]">
              Move across any column below to inspect exact numbers at each Matryoshka size.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            {SERIES.map((s) => (
              <span key={s.key} className="inline-flex items-center gap-2 text-xs text-[#3F3D36]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 sm:grid-cols-6">
          <div>
            <span className="block font-mono text-[10px] uppercase text-[#6B675C]">Selected</span>
            <span className="font-mono text-lg font-semibold text-[#9A6700]">
              {current.dim}d
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-[#6B675C]">Index Size</span>
            <span className="font-mono text-sm font-semibold text-[#1A1915]">
              {SAVINGS_MAP[current.dim] || '1×'} smaller
            </span>
          </div>
          {SERIES.map((s) => (
            <div key={s.key}>
              <span className="block font-mono text-[10px] uppercase text-[#6B675C]">
                {s.label.split(' ')[0]}
              </span>
              <span className="font-mono text-sm font-semibold" style={{ color: s.color }}>
                {Number(current[s.key] ?? 0).toFixed(4)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto rounded-2xl bg-white p-4">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full min-w-[540px]"
            role="img"
            aria-label="Interactive Matryoshka retention chart"
          >
            {[0, 0.25, 0.5, 0.75, 1.0].map((tick) => {
              const y = yPos(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke="#E7E2D5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#6B675C"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {tick.toFixed(2)}
                  </text>
                </g>
              );
            })}

            <line
              x1={xPos(activeIdx)}
              x2={xPos(activeIdx)}
              y1={padT}
              y2={H - padB}
              stroke="#C98A04"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {SERIES.map((s) => {
              const pts = rows
                .map((r, i) => `${xPos(i)},${yPos(Number(r[s.key] ?? 0))}`)
                .join(' ');
              return (
                <g key={s.key}>
                  <polyline
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    points={pts}
                  />
                  {rows.map((r, i) => {
                    const val = Number(r[s.key] ?? 0);
                    const active = i === activeIdx;
                    return (
                      <g key={`${s.key}-${r.dim}`}>
                        {active && (
                          <circle
                            cx={xPos(i)}
                            cy={yPos(val)}
                            r="10"
                            fill={s.color}
                            fillOpacity="0.18"
                          />
                        )}
                        <circle
                          cx={xPos(i)}
                          cy={yPos(val)}
                          r={active ? 6 : 4.2}
                          fill={active ? s.color : '#FFFFFF'}
                          stroke={s.color}
                          strokeWidth="2.2"
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {rows.map((r, i) => {
              const colW = plotW / Math.max(1, rows.length - 1);
              return (
                <rect
                  key={`hit-${r.dim}`}
                  x={xPos(i) - colW / 2}
                  y={padT}
                  width={colW}
                  height={plotH + padB}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIdx(i)}
                  onClick={() => setActiveIdx(i)}
                />
              );
            })}

            {rows.map((r, i) => (
              <text
                key={r.dim}
                x={xPos(i)}
                y={H - 12}
                textAnchor="middle"
                fontSize="12"
                fontWeight={i === activeIdx ? '700' : '500'}
                fill={i === activeIdx ? '#9A6700' : '#6B675C'}
                fontFamily="JetBrains Mono, monospace"
              >
                {r.dim}d
              </text>
            ))}
          </svg>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[28px] bg-[#F4F0E4] p-6 sm:p-8">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="font-mono text-xs uppercase tracking-wider text-[#6B675C]">
              <th className="pb-3 pr-4">Dim</th>
              <th className="pb-3 pr-4 text-right">STS Spearman</th>
              <th className="pb-3 pr-4 text-right">Anisotropy</th>
              <th className="pb-3 pr-4 text-right">Recall@1</th>
              <th className="pb-3 pr-4 text-right">Recall@5</th>
              <th className="pb-3 pr-4 text-right">Recall@10</th>
              <th className="pb-3 pr-4 text-right">MRR@10</th>
              <th className="pb-3 text-right">NDCG@10</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2D5] font-mono">
            {rows.map((r, i) => (
              <tr
                key={r.dim}
                onMouseEnter={() => setActiveIdx(i)}
                className={`cursor-pointer transition-colors ${
                  i === activeIdx ? 'bg-white' : 'hover:bg-white/60'
                }`}
              >
                <td className="py-3.5 pr-4 font-semibold text-[#9A6700]">{r.dim}d</td>
                <td className="py-3.5 pr-4 text-right">{Number(r.sts_spearman).toFixed(4)}</td>
                <td className="py-3.5 pr-4 text-right">{Number(r.anisotropy).toFixed(4)}</td>
                <td className="py-3.5 pr-4 text-right">{Number(r['recall@1']).toFixed(4)}</td>
                <td className="py-3.5 pr-4 text-right">{Number(r['recall@5']).toFixed(4)}</td>
                <td className="py-3.5 pr-4 text-right font-semibold text-[#1A1915]">
                  {Number(r['recall@10']).toFixed(4)}
                </td>
                <td className="py-3.5 pr-4 text-right">{Number(r['mrr@10']).toFixed(4)}</td>
                <td className="py-3.5 text-right">{Number(r['ndcg@10']).toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

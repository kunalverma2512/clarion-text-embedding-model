import { useState } from 'react';

const TOPIC_COLORS = [
  '#C98A04', // golden ochre
  '#1A1915', // deep espresso
  '#0F766E', // deep teal
  '#1D4ED8', // slate blue
  '#C2593F', // warm terracotta
  '#3F6212', // olive
];

function buildTopicColorMap(points) {
  const topics = Array.from(new Set(points.map((p) => p.topic)));
  const map = {};
  topics.forEach((t, i) => {
    map[t] = TOPIC_COLORS[i % TOPIC_COLORS.length];
  });
  return map;
}

function ScatterPlot({
  title,
  badge,
  badgeClass,
  points,
  colorMap,
  hoveredId,
  onHoverId,
}) {
  const W = 460;
  const H = 370;
  const pad = 36;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs, -1);
  const maxX = Math.max(...xs, 1);
  const minY = Math.min(...ys, -1);
  const maxY = Math.max(...ys, 1);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;

  const sx = (x) => pad + ((x - minX) / spanX) * (W - pad * 2);
  const sy = (y) => H - pad - ((y - minY) / spanY) * (H - pad * 2);

  return (
    <div className="rounded-[28px] bg-[#F4F0E4] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#1A1915]">
          {title}
        </h3>
        <span className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${badgeClass}`}>
          {badge}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-4 h-auto w-full rounded-2xl bg-white"
        role="img"
        aria-label={title}
        onMouseLeave={() => onHoverId(null)}
      >
        <line x1={pad} x2={W - pad} y1={H / 2} y2={H / 2} stroke="#E7E2D5" />
        <line x1={W / 2} x2={W / 2} y1={pad} y2={H - pad} stroke="#E7E2D5" />

        {points.map((pt) => {
          const cx = sx(pt.x);
          const cy = sy(pt.y);
          const color = colorMap[pt.topic] || '#C98A04';
          const isHovered = hoveredId === pt.id;
          const isDimmed = hoveredId !== null && !isHovered;

          return (
            <g
              key={pt.id}
              onMouseEnter={() => onHoverId(pt.id)}
              onClick={() => onHoverId(isHovered ? null : pt.id)}
              className="cursor-pointer"
            >
              <circle cx={cx} cy={cy} r="14" fill="transparent" />
              {isHovered && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="14"
                  fill={color}
                  fillOpacity="0.18"
                  stroke={color}
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 8.5 : 6.2}
                fill={color}
                fillOpacity={isDimmed ? 0.25 : 0.92}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ProjectionCanvas({ projection }) {
  const [hoveredId, setHoveredId] = useState(null);

  if (!projection) return null;

  const basePoints = projection.baseline_points || [];
  const trainedPoints = projection.trained_points || [];
  const allPoints = [...basePoints, ...trainedPoints];
  const colorMap = buildTopicColorMap(allPoints);
  const variance = projection.explained_variance_ratio || [];

  const activeTrained = hoveredId
    ? trainedPoints.find((p) => p.id === hoveredId)
    : null;
  const activeBase = hoveredId
    ? basePoints.find((p) => p.id === hoveredId)
    : null;
  const activeAny = activeTrained || activeBase;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-full bg-[#F4F0E4] px-6 py-3.5">
        <div className="flex flex-wrap items-center gap-4">
          {Object.entries(colorMap).map(([topic, color]) => (
            <span
              key={topic}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1915]"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              {topic}
            </span>
          ))}
        </div>
        {variance.length >= 2 && (
          <span className="font-mono text-xs text-[#6B675C]">
            PCA Variance: {(variance[0] * 100).toFixed(1)}% +{' '}
            {(variance[1] * 100).toFixed(1)}%
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {basePoints.length > 0 && (
          <ScatterPlot
            title="Pretrained Foundation"
            badge="Shared Direction Cone"
            badgeClass="bg-white text-[#6B675C]"
            points={basePoints}
            colorMap={colorMap}
            hoveredId={hoveredId}
            onHoverId={setHoveredId}
          />
        )}
        <ScatterPlot
          title={`Clarion-E1 (${projection.dim}d)`}
          badge="Open Topic Islands"
          badgeClass="bg-[#F2C94C] text-[#1A1915]"
          points={trainedPoints}
          colorMap={colorMap}
          hoveredId={hoveredId}
          onHoverId={setHoveredId}
        />
      </div>

      <div className="min-h-[84px] rounded-[24px] bg-[#F4F0E4] px-6 py-5">
        {activeAny ? (
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span
                className="inline-block rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-white"
                style={{ backgroundColor: colorMap[activeAny.topic] || '#1A1915' }}
              >
                {activeAny.topic}
              </span>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#1A1915]">
                {activeAny.text}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3 font-mono text-xs">
              {activeBase && (
                <div className="rounded-xl bg-white px-3.5 py-2 text-[#6B675C]">
                  <span className="block text-[10px] uppercase">Before (x, y)</span>
                  <span className="font-semibold text-[#1A1915]">
                    ({activeBase.x.toFixed(3)}, {activeBase.y.toFixed(3)})
                  </span>
                </div>
              )}
              {activeTrained && (
                <div className="rounded-xl bg-[#F2C94C] px-3.5 py-2 text-[#1A1915]">
                  <span className="block text-[10px] uppercase text-[#1A1915]/70">
                    Clarion-E1 (x, y)
                  </span>
                  <span className="font-semibold">
                    ({activeTrained.x.toFixed(3)}, {activeTrained.y.toFixed(3)})
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="font-mono text-xs text-[#6B675C]">
            Point to any dot on either chart — both plots light up that exact sentence together so you can watch where it moved.
          </p>
        )}
      </div>
    </div>
  );
}

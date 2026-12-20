import { useState } from 'react';
import { Plus, Minus, Compass, Target, Layers, Minimize2 } from 'lucide-react';
import { LANDING_CONTENT } from '../../content/landingContent';
import { BlurReveal } from '../common/MotionPrimitives';

const KPI_ICONS = [Compass, Target, Minimize2, Layers];

export default function DiagnosticSpotlightSection() {
  const { diagnostics, kpis } = LANDING_CONTENT;
  const [activeId, setActiveId] = useState(diagnostics[0].id);

  return (
    <section className="flex min-h-[100svh] w-full flex-col justify-center bg-[#FCFBF7] py-24">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <BlurReveal className="mb-12 max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
            Real Sentences, Real Stories
          </p>
          <h2 className="font-display mt-3 text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-[#1A1915] sm:text-5xl">
            Three real pairs that tell you more than any slide deck.
          </h2>
        </BlurReveal>

        <div className="grid grid-cols-1 gap-3 rounded-[28px] bg-[#F4F0E4] p-3 lg:grid-cols-12">
          {diagnostics.map((card) => {
            const expanded = card.id === activeId;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveId(card.id)}
                className={`flex min-h-[280px] flex-col justify-between rounded-[22px] bg-white p-7 text-left transition-all duration-300 ${
                  expanded
                    ? 'shadow-[0_12px_32px_rgba(26,25,21,0.06)] lg:col-span-6'
                    : 'opacity-65 hover:opacity-95 lg:col-span-3'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FEF9E7] px-3 py-1 font-mono text-[11px] font-semibold text-[#9A6700]">
                      {card.tag}
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F0E4] text-[#1A1915]">
                      {expanded ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </div>

                  <p
                    className={`mt-6 leading-[1.7] text-[#1A1915] ${
                      expanded ? 'text-lg sm:text-[19px]' : 'line-clamp-4 text-sm text-[#6B675C]'
                    }`}
                  >
                    {card.quote}
                  </p>
                </div>

                <div className="mt-8">
                  <p className="text-sm font-semibold text-[#1A1915]">{card.author}</p>
                  <p className="text-xs text-[#6B675C]">{card.role}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 divide-y divide-[#E7E2D5] rounded-[28px] bg-white shadow-[0_2px_14px_rgba(26,25,21,0.03)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {kpis.map((kpi, idx) => {
            const Icon = KPI_ICONS[idx % KPI_ICONS.length];
            return (
              <div key={kpi.label} className="flex flex-col justify-between p-7 sm:p-8">
                <div className="flex items-start justify-end">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF9E7] text-[#9A6700]">
                    <Icon size={17} />
                  </span>
                </div>
                <div className="mt-10">
                  <p className="font-display text-5xl font-semibold leading-none tracking-[-0.02em] text-[#1A1915]">
                    {kpi.main}
                    <span className="ml-0.5 text-3xl text-[#C98A04]">{kpi.accent}</span>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#6B675C]">
                    {kpi.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

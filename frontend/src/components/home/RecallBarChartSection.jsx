import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LANDING_CONTENT } from '../../content/landingContent';
import { BlurReveal, CLARION_EASE } from '../common/MotionPrimitives';

export default function RecallBarChartSection() {
  const { barChart } = LANDING_CONTENT;
  const [activeId, setActiveId] = useState(barChart.metrics[0].id);
  const current = barChart.metrics.find((m) => m.id === activeId) || barChart.metrics[0];

  const basePct = (current.baseValue / current.max) * 100;
  const trainedPct = (current.trainedValue / current.max) * 100;
  const ticks =
    current.max === 100 ? [0, 20, 40, 60, 80, 100] : [0, 0.25, 0.5, 0.75, 1.0];

  return (
    <section className="flex min-h-[100svh] w-full flex-col justify-center bg-[#FCFBF7] py-24">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <BlurReveal className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
              {barChart.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-[#1A1915] sm:text-5xl">
              {barChart.title}
            </h2>
            <p className="mt-5 text-base leading-[1.72] text-[#3F3D36] sm:text-lg">
              {barChart.lead}
            </p>
          </BlurReveal>

          <Link
            to="/benchmarks"
            className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-[#9A6700] hover:underline"
          >
            See all 9 metrics <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {barChart.metrics.map((m) => {
            const active = m.id === activeId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveId(m.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#1A1915] text-[#F2C94C]'
                    : 'bg-[#F4F0E4] text-[#3F3D36] hover:bg-[#e8e2d0]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 rounded-[28px] bg-[#F4F0E4] p-7 sm:p-10">
          <AnimatePresence mode="wait">
            <motion.p
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: CLARION_EASE }}
              className="max-w-3xl text-base leading-[1.72] text-[#1A1915] sm:text-lg"
            >
              {current.story}
            </motion.p>
          </AnimatePresence>

          <div className="relative mt-10">
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-8 hidden justify-between sm:flex">
              {ticks.map((t) => (
                <div key={t} className="h-full border-l border-dashed border-[#d9d2bf]" />
              ))}
            </div>

            <div className="relative z-10 space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#1A1915]">
                  <span>{current.trainedLabel}</span>
                  <span className="font-mono text-sm font-semibold text-[#9A6700]">
                    {current.trainedValue}
                    {current.unit}
                  </span>
                </div>
                <div className="h-14 w-full overflow-hidden rounded-2xl bg-white">
                  <motion.div
                    key={`trained-${current.id}`}
                    initial={{ width: '0%' }}
                    animate={{ width: `${trainedPct}%` }}
                    transition={{ duration: 0.85, ease: CLARION_EASE }}
                    className="flex h-full items-center rounded-2xl bg-[#F2C94C] px-5 text-sm font-semibold text-[#1A1915]"
                  >
                    <span className="truncate">Clarion-E1</span>
                  </motion.div>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#6B675C]">
                  <span>{current.baseLabel}</span>
                  <span className="font-mono text-sm font-semibold text-[#6B675C]">
                    {current.baseValue}
                    {current.unit}
                  </span>
                </div>
                <div className="h-14 w-full overflow-hidden rounded-2xl bg-white">
                  <motion.div
                    key={`base-${current.id}`}
                    initial={{ width: '0%' }}
                    animate={{ width: `${basePct}%` }}
                    transition={{ duration: 0.72, ease: CLARION_EASE }}
                    className="flex h-full items-center rounded-2xl bg-[#DAD3C2] px-5 text-sm font-medium text-[#3F3D36]"
                  >
                    <span className="truncate">Pretrained Foundation</span>
                  </motion.div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-between font-mono text-xs text-[#6B675C]">
              {ticks.map((t) => (
                <span key={t}>
                  {t}
                  {current.unit}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { LANDING_CONTENT } from '../../content/landingContent';
import { BlurReveal, OdometerValue, CLARION_EASE } from '../common/MotionPrimitives';

export default function DarkMatryoshkaSection() {
  const tiers = LANDING_CONTENT.matryoshkaTiers;
  const [activeDim, setActiveDim] = useState(512);
  const selected = tiers.find((t) => t.dim === activeDim) || tiers[0];

  return (
    <section className="flex min-h-[100svh] w-full flex-col justify-center bg-[#FCFBF7] px-2.5 py-12 sm:px-5 sm:py-16">
      <div className="mx-auto w-full max-w-[1440px] rounded-[32px] bg-[#181715] px-5 py-16 text-white sm:px-12 sm:py-24">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <BlurReveal>
            <h2 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-white sm:text-6xl lg:text-[74px]">
              Keep all 768 numbers.{' '}
              <span className="text-white/45">
                <br className="hidden sm:block" />
                Or just 64. Same model.
              </span>
            </h2>
          </BlurReveal>

          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((d) => (
                <span key={d} className="h-2 w-2 rounded-full bg-[#F2C94C]" />
              ))}
            </div>
            <span className="font-mono text-xs text-white/75">
              Zero retraining required
            </span>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="space-y-2.5 rounded-[26px] bg-[#F4F0E4] p-3">
              {tiers.map((tier) => {
                const isSelected = tier.dim === activeDim;
                return (
                  <button
                    key={tier.dim}
                    type="button"
                    onClick={() => setActiveDim(tier.dim)}
                    className={`flex w-full items-center justify-between rounded-[20px] px-5 py-4 text-left transition-all duration-200 ${
                      isSelected
                        ? 'bg-white shadow-[0_6px_20px_rgba(26,25,21,0.08)]'
                        : 'bg-white/60 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-semibold text-[#1A1915]">
                          {tier.title}
                        </span>
                        {tier.badge && (
                          <span className="rounded-full bg-[#F2C94C] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1A1915]">
                            {tier.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#6B675C]">{tier.subtitle}</p>
                    </div>

                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isSelected
                          ? 'bg-[#1A1915] text-[#F2C94C]'
                          : 'bg-[#e7e2d5] text-transparent'
                      }`}
                    >
                      <Check size={13} strokeWidth={3} />
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-6 text-sm leading-relaxed text-white/70">
              Take the first k numbers from any 768d vector and re-normalize.{' '}
              <span className="text-[#F2C94C]">12× lighter</span> index storage at 64d.
            </p>
          </div>

          <div className="lg:col-span-7">
            <motion.div
              layout
              className="flex h-full flex-col justify-between rounded-[26px] bg-[#F2C94C] p-7 text-[#1A1915] sm:p-10"
            >
              <div>
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1A1915]/70">
                      Recall@10 at {selected.dim}d
                    </p>
                    <div className="font-display mt-2 text-6xl font-semibold leading-none tracking-[-0.02em] sm:text-7xl">
                      <OdometerValue value={selected.recall10} />
                    </div>
                  </div>

                  <Link
                    to="/lab"
                    className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#1A1915] px-7 py-3.5 text-sm font-medium text-white transition-transform duration-150 hover:scale-[1.02] hover:bg-[#3F3D36]"
                  >
                    Try {selected.dim}d in Live Lab
                  </Link>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={selected.dim}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: CLARION_EASE }}
                    className="mt-8 max-w-xl text-base leading-[1.7] text-[#1A1915]/90"
                  >
                    {selected.summary}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: 'STS-B Spearman', value: selected.sts },
                  { label: 'NDCG@10', value: selected.ndcg10 },
                  { label: 'MRR@10', value: selected.mrr10 },
                  { label: 'Anisotropy', value: selected.anisotropy },
                  { label: 'Index Footprint', value: selected.size },
                  { label: 'Retraining Needed', value: 'None' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl bg-white/55 px-4 py-3.5 backdrop-blur-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1A1915] text-[#F2C94C]">
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span className="text-xs font-medium text-[#1A1915]/75">
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-lg font-semibold text-[#1A1915]">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Mail } from 'lucide-react';
import { LANDING_CONTENT } from '../../content/landingContent';
import { SITE_CONFIG } from '../../content/siteConfig';
import { BlurReveal, CLARION_EASE } from '../common/MotionPrimitives';

export default function FaqSection() {
  const tabKeys = Object.keys(LANDING_CONTENT.faqTabs);
  const [activeTab, setActiveTab] = useState(tabKeys[0]);
  const [openIdx, setOpenIdx] = useState(0);

  const items = LANDING_CONTENT.faqTabs[activeTab] || [];

  const switchTab = (tab) => {
    setActiveTab(tab);
    setOpenIdx(0);
  };

  return (
    <section className="flex min-h-[100svh] w-full flex-col justify-center bg-[#FCFBF7] py-24">
      <div className="mx-auto w-full max-w-4xl px-5 sm:px-6">
        <BlurReveal className="text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
            Honest Answers
          </p>
          <h2 className="font-display mt-3 text-4xl font-semibold tracking-[-0.02em] text-[#1A1915] sm:text-5xl">
            Questions you&rsquo;d actually ask in an interview — or over coffee.
          </h2>
        </BlurReveal>

        <div className="mx-auto mt-10 max-w-3xl rounded-[28px] bg-[#F4F0E4] p-4 sm:p-6">
          <div className="flex flex-wrap justify-center gap-2">
            {tabKeys.map((tab) => {
              const active = tab === activeTab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchTab(tab)}
                  className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#1A1915] text-[#F2C94C]'
                      : 'bg-white text-[#3F3D36] hover:text-[#1A1915]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="mt-6 space-y-2.5">
            {items.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="overflow-hidden rounded-[20px] bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="text-sm font-semibold text-[#1A1915] sm:text-base">
                      {item.q}
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F0E4] text-[#1A1915]">
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: CLARION_EASE }}
                      >
                        <p className="px-6 pb-5 text-sm leading-[1.74] text-[#3F3D36]">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[20px] bg-white/85 px-6 py-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1A1915] font-display text-xs font-semibold text-[#F2C94C]">
                KV
              </div>
              <div>
                <p className="text-xs text-[#6B675C]">Still curious about something?</p>
                <p className="text-sm font-semibold text-[#1A1915]">
                  {SITE_CONFIG.author.name}
                </p>
              </div>
            </div>

            <a
              href={`mailto:${SITE_CONFIG.author.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#F2C94C] px-5 py-2.5 text-sm font-semibold text-[#1A1915] transition-colors hover:bg-[#E3B534]"
            >
              <Mail size={15} />
              <span>Mail</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

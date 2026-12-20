import { motion } from 'framer-motion';
import { Sparkles, Check } from 'lucide-react';
import { LANDING_CONTENT } from '../../content/landingContent';
import { ClarionMark, BlurReveal, CLARION_EASE } from '../common/MotionPrimitives';

export default function BeforeAfterSplitSection() {
  const { eyebrow, title, lead, before, after } = LANDING_CONTENT.beforeAfter;

  return (
    <section className="flex min-h-[100svh] w-full flex-col justify-center bg-[#FCFBF7] py-24">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <BlurReveal className="mb-12 max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
            {eyebrow}
          </p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-[#1A1915] sm:text-5xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-[1.72] text-[#3F3D36] sm:text-lg">
            {lead}
          </p>
        </BlurReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 32, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.78, ease: CLARION_EASE }}
            className="flex min-h-[480px] flex-col justify-between rounded-[28px] bg-[#F4F0E4] p-8 sm:p-10"
          >
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6B675C]">
                {before.label}
              </span>
              <div className="mt-4 flex items-center gap-2.5">
                <ClarionMark size={26} bgColor="#9C9688" strokeColor="#FFFFFF" accentColor="#F4F0E4" />
                <span className="font-display text-lg font-semibold text-[#6B675C]">
                  ModernBERT Foundation
                </span>
              </div>
              <h3 className="font-display mt-7 text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#1A1915]">
                {before.headline}
              </h3>
              <p className="mt-4 text-sm leading-[1.72] text-[#3F3D36]">
                {before.description}
              </p>
            </div>

            <ul className="mt-10 space-y-3.5">
              {before.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#3F3D36]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A1915]/10 text-[#3F3D36]">
                    <Sparkles size={11} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20, y: 32, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.84, delay: 0.14, ease: CLARION_EASE }}
            className="flex min-h-[480px] flex-col justify-between rounded-[28px] bg-[#F2C94C] p-8 text-[#1A1915] shadow-[0_24px_56px_rgba(217,164,4,0.18)] sm:p-10"
          >
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1A1915]/75">
                {after.label}
              </span>
              <div className="mt-4 flex items-center gap-2.5">
                <ClarionMark size={26} bgColor="#1A1915" strokeColor="#FCFBF7" accentColor="#F2C94C" />
                <span className="font-display text-lg font-semibold text-[#1A1915]">
                  Clarion-E1
                </span>
              </div>
              <h3 className="font-display mt-7 text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#1A1915]">
                {after.headline}
              </h3>
              <p className="mt-4 text-sm leading-[1.72] text-[#1A1915]/85">
                {after.description}
              </p>
            </div>

            <ul className="mt-10 space-y-3.5">
              {after.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm font-medium text-[#1A1915]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A1915] text-[#F2C94C]">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

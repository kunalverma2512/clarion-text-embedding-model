import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LANDING_CONTENT } from '../../content/landingContent';
import { MediaSlot, ClarionMark, CLARION_EASE } from '../common/MotionPrimitives';

export default function HeroSection() {
  const { hero } = LANDING_CONTENT;
  const marqueeLoop = [...hero.marqueeItems, ...hero.marqueeItems];
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let rafId = 0;
    let timerId = 0;
    rafId = requestAnimationFrame(() => {
      timerId = window.setTimeout(() => {
        setExpanded(true);
      }, 180);
    });
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, []);

  return (
    <section className="relative flex min-h-[100svh] w-full items-center justify-center bg-[#FCFBF7] p-2.5 sm:p-4">
      <motion.div
        initial={{
          clipPath: 'inset(26% 32% 26% 32% round 32px)',
          opacity: 0.96,
        }}
        animate={
          expanded
            ? { clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1 }
            : { clipPath: 'inset(26% 32% 26% 32% round 32px)', opacity: 0.96 }
        }
        transition={{ duration: 1.25, ease: CLARION_EASE }}
        style={{ willChange: 'clip-path' }}
        className="relative flex min-h-[calc(100svh-1.25rem)] w-full max-w-[1440px] flex-col overflow-hidden rounded-[28px] sm:min-h-[calc(100svh-2rem)]"
      >
        <motion.div
          initial={{ scale: 1.07 }}
          animate={expanded ? { scale: 1 } : { scale: 1.07 }}
          transition={{ duration: 1.45, ease: CLARION_EASE }}
          className="flex flex-1 flex-col"
        >
          <MediaSlot
            variant="hero-sunlit"
            slotLabel="Hero Backdrop"
            className="flex flex-1 flex-col justify-between p-6 pt-28 sm:p-10 sm:pt-32 lg:p-14 lg:pt-36"
          >
            <div className="max-w-4xl">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.7, delay: 0.45, ease: CLARION_EASE }}
                className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#F2C94C]"
              >
                {hero.eyebrow}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                animate={
                  expanded
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, y: 20, filter: 'blur(6px)' }
                }
                transition={{ duration: 0.85, delay: 0.56, ease: CLARION_EASE }}
                className="font-display mt-5 text-[40px] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FCFBF7] sm:text-6xl lg:text-[68px]"
              >
                {hero.titleLine1}
                <br />
                {hero.titleLine2}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                transition={{ duration: 0.75, delay: 0.72, ease: CLARION_EASE }}
                className="mt-6 max-w-2xl text-base leading-[1.72] text-white/85 sm:text-lg"
              >
                {hero.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.68, delay: 0.86, ease: CLARION_EASE }}
                className="mt-9 flex flex-wrap items-center gap-5"
              >
                <Link
                  to={hero.primaryCta.to}
                  className="inline-flex items-center gap-3 rounded-full bg-[#F2C94C] px-7 py-3.5 text-sm font-semibold text-[#1A1915] shadow-[0_8px_28px_rgba(0,0,0,0.2)] transition-all duration-200 hover:scale-[1.02] hover:bg-[#E3B534]"
                >
                  <span>{hero.primaryCta.label}</span>
                  <span className="h-2 w-2 rounded-full bg-[#1A1915]" />
                </Link>
                <Link
                  to={hero.secondaryCta.to}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white/92 transition-colors hover:text-[#F2C94C]"
                >
                  <span>{hero.secondaryCta.label}</span>
                  <ArrowRight size={15} />
                </Link>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.78, delay: 0.96, ease: CLARION_EASE }}
              className="mt-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
            >
              <div className="max-w-lg overflow-hidden">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span key={i} className="h-2 w-2 rounded-full bg-[#F2C94C]" />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-white/90">
                    {hero.trustCaption}
                  </span>
                </div>

                <div className="marquee-fade-mask mt-4 overflow-hidden">
                  <div className="animate-clarion-marquee items-center gap-8">
                    {marqueeLoop.map((item, idx) => (
                      <span
                        key={`${item}-${idx}`}
                        className="whitespace-nowrap font-mono text-xs font-medium tracking-wide text-white/75"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <Link
                to={hero.featuredCard.to}
                className="group flex w-full max-w-[430px] items-stretch gap-4 rounded-[24px] bg-[#F4F0E4] p-3 shadow-[0_20px_52px_rgba(0,0,0,0.28)] transition-transform duration-200 hover:-translate-y-1"
              >
                <MediaSlot
                  variant="card-obsidian"
                  className="flex w-28 shrink-0 flex-col items-center justify-center gap-2 rounded-[18px] p-3 text-center sm:w-32"
                >
                  <ClarionMark size={32} bgColor="#F2C94C" strokeColor="#1A1915" accentColor="#1A1915" />
                  <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-white/90">
                    Clarion E1
                  </span>
                </MediaSlot>
                <div className="flex flex-1 flex-col justify-between py-1 pr-2">
                  <div>
                    <span className="inline-block rounded-full bg-[#1A1915] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#F2C94C]">
                      {hero.featuredCard.badge}
                    </span>
                    <p className="mt-2.5 text-sm font-medium leading-snug text-[#1A1915] group-hover:text-[#9A6700]">
                      {hero.featuredCard.title}
                    </p>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#1A1915]">
                      {hero.featuredCard.metric}
                    </span>
                    <span className="text-[11px] leading-tight text-[#6B675C]">
                      {hero.featuredCard.metricCaption}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          </MediaSlot>
        </motion.div>
      </motion.div>
    </section>
  );
}

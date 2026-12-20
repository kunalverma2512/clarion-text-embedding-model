import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { LANDING_CONTENT } from '../../content/landingContent';
import { BlurReveal, MediaSlot } from '../common/MotionPrimitives';

export default function PhilosophyStatementSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.96]);

  return (
    <section
      ref={ref}
      className="flex min-h-[100svh] w-full items-center justify-center bg-[#FCFBF7] px-2.5 py-8 sm:px-4"
    >
      <motion.div
        style={{ scale }}
        className="mx-auto w-full max-w-[1440px] overflow-hidden rounded-[28px]"
      >
        <MediaSlot
          variant="statement-amber"
          slotLabel="Statement Backdrop"
          className="flex min-h-[82svh] items-center justify-center px-6 py-24"
        >
          <BlurReveal className="mx-auto max-w-4xl text-center">
            <h2 className="font-display text-4xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#FCFBF7] sm:text-5xl lg:text-[60px]">
              {LANDING_CONTENT.philosophy.text}
            </h2>
          </BlurReveal>
        </MediaSlot>
      </motion.div>
    </section>
  );
}

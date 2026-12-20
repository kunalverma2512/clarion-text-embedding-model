import { Link } from 'react-router-dom';
import { LANDING_CONTENT } from '../../content/landingContent';
import { MediaSlot, BlurReveal } from '../common/MotionPrimitives';

export default function StickyArchitectureSection() {
  const { stickyStages } = LANDING_CONTENT;

  return (
    <section className="w-full bg-[#FCFBF7] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <BlurReveal className="mb-14 max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
            Step Inside the Complete Journey
          </p>
          <h2 className="font-display mt-3 text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-[#1A1915] sm:text-5xl">
            Nine steps from how language began to a live model you can test.
          </h2>
        </BlurReveal>

        <div className="space-y-12">
          {stickyStages.map((stage, idx) => (
            <div
              key={stage.step}
              style={{ top: `${84 + idx * 8}px` }}
              className="sticky grid min-h-[540px] grid-cols-1 gap-3 rounded-[28px] bg-[#F4F0E4] p-3 shadow-[0_14px_42px_rgba(26,25,21,0.06)] lg:grid-cols-2"
            >
              <div className="flex flex-col justify-between rounded-[22px] bg-white p-7 sm:p-10">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F4F0E4] px-3.5 py-1.5 text-xs font-semibold text-[#1A1915]">
                      {stage.category}
                    </span>
                    <span className="font-mono text-base font-semibold text-[#9A6700]">
                      {stage.step}
                    </span>
                  </div>

                  <h3 className="font-display mt-8 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#1A1915]">
                    {stage.title}
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-[1.74] text-[#3F3D36] sm:text-[15px]">
                    {stage.description}
                  </p>
                </div>

                <div className="mt-10">
                  <p className="text-xs font-semibold text-[#1A1915]">Key concepts</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {stage.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#F4F0E4] px-3 py-1.5 font-mono text-xs font-medium text-[#3F3D36]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={stage.to}
                    className="mt-6 flex w-full items-center justify-center rounded-full bg-[#F2C94C] px-6 py-3.5 text-sm font-semibold text-[#1A1915] transition-colors hover:bg-[#E3B534]"
                  >
                    {stage.cta}
                  </Link>
                </div>
              </div>

              <MediaSlot
                variant={stage.slotVariant}
                slotLabel={stage.slotLabel}
                className="flex min-h-[300px] flex-col justify-end rounded-[22px] p-6"
              >
                <div className="ml-auto max-w-xs rounded-[18px] bg-white/15 p-5 text-white backdrop-blur-xl">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 rounded-full bg-[#F2C94C]" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white">
                    {stage.quote}
                  </p>
                  <p className="mt-3 font-mono text-[11px] text-white/75">
                    {stage.quoteMeta}
                  </p>
                </div>
              </MediaSlot>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

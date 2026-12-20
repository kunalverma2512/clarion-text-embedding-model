import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { BlurReveal, MediaSlot } from '../common/MotionPrimitives';

export default function PreFooterCtaSection() {
  return (
    <section className="flex min-h-[88svh] w-full items-center bg-[#FCFBF7] px-2.5 py-10 sm:px-5">
      <div className="mx-auto w-full max-w-[1440px] overflow-hidden rounded-[32px]">
        <MediaSlot
          variant="cta-sunlit"
          slotLabel="CTA Backdrop"
          className="px-6 py-20 sm:px-12 sm:py-24"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <BlurReveal className="lg:col-span-6">
              <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-[#FCFBF7] sm:text-5xl lg:text-[54px]">
                Don&rsquo;t just read about embeddings. Type two sentences and watch them move.
              </h2>
              <ul className="mt-7 space-y-3.5 text-sm text-white/90 sm:text-base">
                {[
                  'Compare any two sentences beside their unrelated noise floor',
                  'Watch scores hold steady as vectors shrink from 768d to 64d',
                  'Inspect real tokens, attention masks, and L2 norms live',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F2C94C] text-[#1A1915]">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </BlurReveal>

            <div className="lg:col-span-6">
              <div className="rounded-[26px] bg-white/12 p-6 text-white backdrop-blur-xl sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F2C94C]">
                  Jump Straight In
                </p>
                <div className="mt-5 space-y-3">
                  {[
                    {
                      title: 'Live Embedding Studio',
                      sub: 'Run similarity tests, search passages & inspect tokens',
                      to: '/lab',
                    },
                    {
                      title: '2D Hypersphere Explorer',
                      sub: 'Synchronized Before & After PCA projections',
                      to: '/space',
                    },
                    {
                      title: 'Interactive Benchmarks',
                      sub: 'Hover Matryoshka curves & inspect 12 real pairs',
                      to: '/benchmarks',
                    },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex items-center justify-between rounded-2xl bg-white/12 px-5 py-4 transition-colors hover:bg-[#F2C94C] hover:text-[#1A1915]"
                    >
                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="mt-0.5 text-xs text-white/75 group-hover:text-[#1A1915]/75">
                          {item.sub}
                        </p>
                      </div>
                      <ArrowRight size={16} />
                    </Link>
                  ))}
                </div>

                <div className="mt-7 grid grid-cols-2 gap-4 pt-1 font-mono">
                  <div>
                    <p className="font-display text-3xl font-semibold text-white">125k</p>
                    <p className="text-[11px] text-white/75">Curated training examples</p>
                  </div>
                  <div>
                    <p className="font-display text-3xl font-semibold text-[#F2C94C]">94.4%</p>
                    <p className="text-[11px] text-white/75">Recall@10 unseen score</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MediaSlot>
      </div>
    </section>
  );
}

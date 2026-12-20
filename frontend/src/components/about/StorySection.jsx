import { MediaSlot, BlurReveal, ClarionMark } from '../common/MotionPrimitives';
import { ABOUT_CONTENT } from '../../content/aboutContent';

export default function StorySection() {
  return (
    <section className="w-full bg-[#FCFBF7] px-3 pt-24 pb-12 sm:px-5">
      <div className="mx-auto max-w-[1400px] space-y-10">
        <MediaSlot
          variant="card-studio"
          slotLabel="About Banner Photo"
          className="flex min-h-[380px] items-end rounded-[32px] p-8 sm:min-h-[480px] sm:p-14"
        >
          <BlurReveal className="max-w-4xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#F2C94C]">
              {ABOUT_CONTENT.eyebrow}
            </p>
            <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-6xl">
              {ABOUT_CONTENT.title}
            </h1>
          </BlurReveal>
        </MediaSlot>

        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 rounded-[28px] bg-[#F4F0E4] p-7 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-display text-6xl leading-none text-[#C98A04]">&ldquo;</span>
            <p className="font-display -mt-4 text-xl font-medium leading-[1.52] text-[#1A1915] sm:text-2xl">
              {ABOUT_CONTENT.intro}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 rounded-[22px] bg-white p-6 lg:col-span-5 lg:items-center">
            {[
              { val: '149M', label: 'ModernBERT Params' },
              { val: '125k', label: 'Curated Triplets' },
              { val: '94.4%', label: 'Recall@10 Unseen' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-2xl font-semibold text-[#9A6700] sm:text-3xl">
                  {s.val}
                </p>
                <p className="mt-1 text-[11px] leading-tight text-[#6B675C]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 rounded-[28px] bg-white p-8 shadow-[0_2px_14px_rgba(26,25,21,0.04)] sm:p-12 md:grid-cols-12">
          <div className="flex items-center justify-center md:col-span-4">
            <div className="flex h-40 w-40 items-center justify-center rounded-[32px] bg-[#FEF9E7]">
              <ClarionMark size={92} bgColor="#1A1915" strokeColor="#FCFBF7" accentColor="#F2C94C" />
            </div>
          </div>
          <div className="md:col-span-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
              {ABOUT_CONTENT.emblem.eyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#1A1915]">
              {ABOUT_CONTENT.emblem.title}
            </h2>
            <p className="mt-4 text-base leading-[1.78] text-[#3F3D36]">
              {ABOUT_CONTENT.emblem.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

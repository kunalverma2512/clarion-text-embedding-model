import SectionHeader from '../common/SectionHeader';
import { ABOUT_CONTENT } from '../../content/aboutContent';

export default function LimitationsAndRoadmapSection() {
  const { roadmap } = ABOUT_CONTENT;

  return (
    <section className="w-full bg-[#FCFBF7] px-3 py-12 sm:px-5">
      <div className="mx-auto max-w-[1400px] rounded-[32px] bg-[#181715] px-6 py-20 text-white sm:px-14 sm:py-24">
        <SectionHeader
          eyebrow={roadmap.eyebrow}
          title={roadmap.title}
          lead={roadmap.description}
          dark
        />
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {roadmap.items.map((item) => (
            <div key={item.version} className="rounded-[24px] bg-white/10 p-7 backdrop-blur-sm">
              <span className="font-mono text-xs font-semibold text-[#F2C94C]">
                {item.version}
              </span>
              <p className="mt-3 text-sm leading-[1.74] text-white/85">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

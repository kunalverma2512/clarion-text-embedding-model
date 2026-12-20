import SectionBand from '../common/SectionBand';
import SectionHeader from '../common/SectionHeader';
import { ABOUT_CONTENT } from '../../content/aboutContent';

export default function DesignPrinciplesSection() {
  return (
    <SectionBand tone="canvas" size="default">
      <SectionHeader
        eyebrow="WHAT WE CARE ABOUT"
        title="Four simple promises"
        mutedSuffix="behind every page."
      />

      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
        {ABOUT_CONTENT.principles.map((p, i) => (
          <div key={p.title} className="rounded-[24px] bg-[#F4F0E4] p-8">
            <span className="font-mono text-xs font-semibold text-[#9A6700]">
              0{i + 1}
            </span>
            <h3 className="font-display mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#1A1915]">
              {p.title}
            </h3>
            <p className="mt-3 text-sm leading-[1.72] text-[#3F3D36]">
              {p.description}
            </p>
          </div>
        ))}
      </div>
    </SectionBand>
  );
}

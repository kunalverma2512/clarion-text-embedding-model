import SectionBand from '../components/common/SectionBand';
import { BlurReveal } from '../components/common/MotionPrimitives';
import AuthorProfileCard from '../components/connect/AuthorProfileCard';
import DirectChannelsSection from '../components/connect/DirectChannelsSection';
import ProjectLinksSection from '../components/connect/ProjectLinksSection';

export default function ConnectPage() {
  return (
    <div className="bg-[#FCFBF7]">
      <SectionBand tone="canvas" size="hero" fullViewport>
        <BlurReveal className="max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
            Connect
          </p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-[#1A1915] sm:text-6xl">
            Good projects start conversations.
          </h1>
          <p className="mt-4 text-base leading-[1.72] text-[#3F3D36] sm:text-lg">
            If something here sparked a question, reminded you of a problem you are working on, or you want to chat about an applied science role — drop a note anytime.
          </p>
        </BlurReveal>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
          <AuthorProfileCard />
          <DirectChannelsSection />
        </div>

        <ProjectLinksSection />
      </SectionBand>
    </div>
  );
}

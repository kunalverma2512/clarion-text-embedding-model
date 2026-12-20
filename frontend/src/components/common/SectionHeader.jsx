import { BlurReveal } from './MotionPrimitives';

export default function SectionHeader({
  eyebrow,
  title,
  mutedSuffix,
  lead,
  align = 'left',
  dark = false,
}) {
  const alignClass = align === 'center' ? 'mx-auto text-center max-w-3xl' : 'max-w-3xl';

  return (
    <BlurReveal className={alignClass}>
      {eyebrow && (
        <p
          className={`font-mono text-xs font-semibold uppercase tracking-[0.14em] ${
            dark ? 'text-[#F2C94C]' : 'text-[#9A6700]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-display mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[56px] ${
          dark ? 'text-white' : 'text-[#1A1915]'
        }`}
      >
        {title}
        {mutedSuffix && (
          <span className={dark ? 'text-white/45' : 'text-[#6B675C]/75'}>
            {' '}
            {mutedSuffix}
          </span>
        )}
      </h2>
      {lead && (
        <p
          className={`mt-5 text-base leading-[1.72] sm:text-lg ${
            dark ? 'text-white/75' : 'text-[#3F3D36]'
          }`}
        >
          {lead}
        </p>
      )}
    </BlurReveal>
  );
}

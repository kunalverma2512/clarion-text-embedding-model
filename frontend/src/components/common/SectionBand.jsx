export default function SectionBand({
  tone = 'canvas',
  size = 'default',
  fullViewport = false,
  id,
  className = '',
  children,
}) {
  const bgMap = {
    canvas: 'bg-[#FCFBF7]',
    white: 'bg-[#FCFBF7]',
    surface: 'bg-[#F4F0E4]',
    cream: 'bg-[#F4F0E4]',
    tinted: 'bg-[#FCFBF7]',
    dark: 'bg-[#181715] text-white',
    yellow: 'bg-[#F2C94C] text-[#1A1915]',
  };

  const padClass =
    size === 'hero'
      ? 'pt-28 pb-14 md:pt-36 md:pb-20'
      : size === 'compact'
      ? 'py-12 md:py-16'
      : 'py-24 md:py-32';

  const vpClass = fullViewport ? 'flex min-h-[92svh] flex-col justify-center lg:min-h-[100svh]' : '';

  return (
    <section
      id={id}
      className={`w-full ${bgMap[tone] || bgMap.canvas} ${padClass} ${vpClass} ${className}`}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">{children}</div>
    </section>
  );
}

export default function MetricReadout({
  label,
  value,
  baselineValue,
  delta,
  caption,
}) {
  return (
    <div className="rounded-[24px] bg-white p-6 shadow-[0_2px_14px_rgba(26,25,21,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6B675C]">
          {label}
        </span>
        {delta && (
          <span className="rounded-full bg-[#FEF9E7] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#9A6700]">
            {delta}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="font-display text-4xl font-semibold tracking-[-0.02em] text-[#1A1915]">
          {value}
        </span>
        {baselineValue && (
          <span className="font-mono text-sm text-[#8F8A7E] line-through">
            {baselineValue}
          </span>
        )}
      </div>

      {caption && (
        <p className="mt-3 text-sm leading-relaxed text-[#6B675C]">{caption}</p>
      )}
    </div>
  );
}

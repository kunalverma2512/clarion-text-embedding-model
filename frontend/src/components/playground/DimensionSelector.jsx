import { SITE_CONFIG } from '../../content/siteConfig';

const SAVINGS = {
  768: '1×',
  512: '1.5×',
  256: '3×',
  128: '6×',
  64: '12×',
};

export default function DimensionSelector({ dim, onChange }) {
  const numDim = Number(dim);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="inline-flex rounded-full bg-[#F4F0E4] p-1">
        {SITE_CONFIG.dims.map((d) => {
          const active = d === numDim;
          return (
            <button
              key={d}
              type="button"
              onClick={() => onChange(d)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#F2C94C] text-[#1A1915]'
                  : 'text-[#6B675C] hover:text-[#1A1915]'
              }`}
            >
              {d}d
            </button>
          );
        })}
      </div>
      <span className="rounded-full bg-[#FEF9E7] px-3 py-1 font-mono text-xs font-semibold text-[#9A6700]">
        {SAVINGS[numDim] || '1×'} index size
      </span>
    </div>
  );
}

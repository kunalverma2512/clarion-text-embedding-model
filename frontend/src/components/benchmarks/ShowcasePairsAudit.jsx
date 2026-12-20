import { useState } from 'react';

const CATEGORY_STYLES = {
  paraphrase: 'bg-[#F2C94C] text-[#1A1915]',
  hard_negative: 'bg-[#1A1915] text-white',
  unrelated: 'bg-white text-[#6B675C]',
};

const TABS = [
  { id: 'all', label: 'All (12)' },
  { id: 'paraphrase', label: 'Paraphrase' },
  { id: 'hard_negative', label: 'Hard Negative' },
  { id: 'unrelated', label: 'Unrelated' },
];

export default function ShowcasePairsAudit({ pairs = [] }) {
  const [filter, setFilter] = useState('all');

  const visible =
    filter === 'all' ? pairs : pairs.filter((p) => p.category === filter);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#6B675C]">
          Showing {visible.length} of {pairs.length} everyday sentence pairs (768d cosine).
        </p>

        <div className="inline-flex flex-wrap rounded-full bg-[#F4F0E4] p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#1A1915] text-[#F2C94C]'
                  : 'text-[#6B675C] hover:text-[#1A1915]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {visible.map((pair, idx) => {
          const deltaVal = Number(pair.delta ?? 0);
          const deltaStr = deltaVal > 0 ? `+${deltaVal.toFixed(4)}` : deltaVal.toFixed(4);
          return (
            <div key={idx} className="rounded-[24px] bg-[#F4F0E4] p-6">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-3 py-0.5 font-mono text-xs font-semibold ${
                    CATEGORY_STYLES[pair.category] || CATEGORY_STYLES.unrelated
                  }`}
                >
                  {pair.category}
                </span>
                <span className="font-mono text-xs text-[#6B675C]">
                  Delta {deltaStr}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm leading-relaxed text-[#1A1915]">
                <p>
                  <span className="font-mono text-xs text-[#6B675C]">A: </span>
                  {pair.text_a}
                </p>
                <p>
                  <span className="font-mono text-xs text-[#6B675C]">B: </span>
                  {pair.text_b}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 font-mono text-xs">
                <div>
                  <span className="block text-[#6B675C]">Pretrained Base</span>
                  <span className="text-lg font-semibold text-[#6B675C]">
                    {Number(pair.baseline_cosine).toFixed(4)}
                  </span>
                </div>
                <div>
                  <span className="block text-[#9A6700]">Clarion-E1</span>
                  <span className="text-lg font-semibold text-[#9A6700]">
                    {Number(pair.trained_cosine).toFixed(4)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

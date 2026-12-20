import { useState } from 'react';
import { semanticSearch } from '../../api/client';

const SAMPLE_QUERIES = [
  'How does monetary policy cool inflation?',
  'Why do vaccines protect people before infection?',
  'Why is binary search logarithmic?',
  'How do you keep pasta from sticking while boiling?',
];

export default function SemanticSearchPanel({ dim, onShowcaseError }) {
  const [query, setQuery] = useState(SAMPLE_QUERIES[0]);
  const [modelKey, setModelKey] = useState('trained');
  const [topK, setTopK] = useState(5);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    try {
      const res = await semanticSearch({
        query: q,
        dim,
        top_k: topK,
        model: modelKey,
      });
      setResponse(res);
    } catch (err) {
      if (err.isShowcaseOnly) {
        if (onShowcaseError) onShowcaseError(err.message);
        setError(
          'Real-time inference is currently in On-Demand Standby Mode to conserve cloud compute. You can explore verified results in Benchmarks and 2D Vector Space, or request a live session via Connect.'
        );
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-[#F4F0E4] p-6 sm:p-8">
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUERIES.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => setQuery(sq)}
              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#1A1915] transition-colors hover:bg-[#F2C94C]"
            >
              {sq}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a search query across the passage corpus..."
            className="flex-1 rounded-full bg-white px-5 py-3 text-sm text-[#1A1915] outline-2 outline-transparent focus:outline-[#F2C94C]"
          />
          <button
            type="button"
            disabled={loading}
            onClick={handleSearch}
            className="rounded-full bg-[#F2C94C] px-7 py-3 text-sm font-semibold text-[#1A1915] transition-colors hover:bg-[#E3B534] disabled:opacity-60"
          >
            {loading ? 'Searching...' : `Search (${dim}d)`}
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full bg-white p-1">
            <button
              type="button"
              onClick={() => setModelKey('trained')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                modelKey === 'trained'
                  ? 'bg-[#F2C94C] text-[#1A1915]'
                  : 'text-[#6B675C] hover:text-[#1A1915]'
              }`}
            >
              Clarion-E1
            </button>
            <button
              type="button"
              onClick={() => setModelKey('baseline')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                modelKey === 'baseline'
                  ? 'bg-[#1A1915] text-white'
                  : 'text-[#6B675C] hover:text-[#1A1915]'
              }`}
            >
              Pretrained Base
            </button>
          </div>

          <label className="flex items-center gap-2 font-mono text-xs text-[#6B675C]">
            Top K:
            <select
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="rounded-full bg-white px-3 py-1.5 font-semibold text-[#1A1915]"
            >
              {[3, 5, 8, 10].map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <p className="mt-4 rounded-2xl bg-[#FEF9E7] px-4 py-3 text-sm text-[#1A1915]">
            {error}
          </p>
        )}
      </div>

      {response && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 font-mono text-xs text-[#6B675C]">
            <span>
              Model: <strong className="text-[#1A1915]">{response.model}</strong> · Dim:{' '}
              <strong className="text-[#9A6700]">{response.dim}d</strong> · Savings:{' '}
              <strong className="text-[#9A6700]">{response.storage_savings_ratio}×</strong>
            </span>
            <span>{response.latency_ms} ms</span>
          </div>

          {response.results.map((hit) => (
            <div key={hit.id} className="rounded-[22px] bg-[#F4F0E4] p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#6B675C]">
                    #{hit.rank}
                  </span>
                  <span className="rounded-full bg-[#F2C94C] px-3 py-0.5 font-mono text-xs font-semibold text-[#1A1915]">
                    {hit.topic}
                  </span>
                </div>
                <span className="font-mono text-base font-semibold text-[#1A1915]">
                  {Number(hit.score).toFixed(4)}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#1A1915]">{hit.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { inspectTokens } from '../../api/client';

export default function TokenInspectorPanel({ onShowcaseError }) {
  const [text, setText] = useState('Why do central banks increase interest rates?');
  const [mode, setMode] = useState('query');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runInspect = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await inspectTokens({ text, mode, max_length: 64 });
      setData(res);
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#3F3D36]">
            See how your sentence splits into subword pieces, gets its prefix cue, and finishes with unit length 1.0000.
          </p>
          <div className="inline-flex rounded-full bg-white p-1">
            {['query', 'passage', 'raw'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-full px-3.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  mode === m ? 'bg-[#1A1915] text-[#F2C94C]' : 'text-[#6B675C] hover:text-[#1A1915]'
                }`}
              >
                {m === 'raw' ? 'raw' : `${m}:`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 rounded-full bg-white px-5 py-3 text-sm text-[#1A1915] outline-2 outline-transparent focus:outline-[#F2C94C]"
          />
          <button
            type="button"
            disabled={loading}
            onClick={runInspect}
            className="rounded-full bg-[#F2C94C] px-7 py-3 text-sm font-semibold text-[#1A1915] transition-colors hover:bg-[#E3B534] disabled:opacity-60"
          >
            {loading ? 'Inspecting...' : 'Inspect Tokens'}
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-2xl bg-[#FEF9E7] px-4 py-3 text-sm text-[#1A1915]">
            {error}
          </p>
        )}
      </div>

      {data && (
        <div className="space-y-6 rounded-[28px] bg-[#F4F0E4] p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-4 font-mono text-xs sm:grid-cols-4">
            <div className="rounded-2xl bg-white p-4">
              <span className="block text-[#6B675C]">Formatted Input</span>
              <span className="mt-1 block truncate font-semibold text-[#1A1915]">
                {data.formatted_text}
              </span>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <span className="block text-[#6B675C]">Real Tokens</span>
              <span className="mt-1 block text-lg font-semibold text-[#1A1915]">
                {data.real_token_count}
              </span>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <span className="block text-[#6B675C]">Vector Norm</span>
              <span className="mt-1 block text-lg font-semibold text-[#9A6700]">
                {Number(data.embedding_norm).toFixed(4)}
              </span>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <span className="block text-[#6B675C]">Latency</span>
              <span className="mt-1 block text-lg font-semibold text-[#1A1915]">
                {data.latency_ms} ms
              </span>
            </div>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#6B675C]">
              Token Sequence, Attention Mask &amp; Hidden Norms
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.tokens.map((tok, i) => {
                const isActive = data.attention_mask[i] === 1;
                return (
                  <div
                    key={i}
                    className={`rounded-full px-3 py-1.5 font-mono text-xs ${
                      isActive
                        ? 'bg-white font-semibold text-[#1A1915]'
                        : 'bg-white/50 text-[#8F8A7E]'
                    }`}
                  >
                    <span>{tok}</span>
                    <span className="ml-2 text-[10px] opacity-75">
                      m={data.attention_mask[i]} · {Number(data.token_norms[i]).toFixed(1)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#6B675C]">
              First {data.embedding_preview.length} Coordinates ({data.embedding_dim}d)
            </p>
            <div className="mt-2 overflow-x-auto rounded-2xl bg-[#181715] p-4 font-mono text-xs text-[#F2C94C]">
              [{data.embedding_preview.map((v) => Number(v).toFixed(4)).join(', ')}, ...]
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

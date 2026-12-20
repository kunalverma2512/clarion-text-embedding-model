import { useState } from 'react';
import { compareTexts } from '../../api/client';
import { SITE_CONFIG } from '../../content/siteConfig';

const PRESETS = [
  {
    label: 'Zero-Word Overlap',
    mode: 'query',
    textA: 'My laptop battery drains way too quickly.',
    textB: 'The notebook loses power in less than an hour.',
  },
  {
    label: 'Paraphrase',
    mode: 'query',
    textA: 'How can I boil pasta so it does not stick together?',
    textB: 'Cook pasta in plenty of boiling salted water and stir during the first minute.',
  },
  {
    label: 'Domain Contrast',
    mode: 'query',
    textA: 'How do I boil pasta properly on a stove?',
    textB: 'Rinse white rice thoroughly before simmering it covered on a stove.',
  },
  {
    label: 'Unrelated Pair',
    mode: 'query',
    textA: 'I love eating hot chocolate cake after dinner.',
    textB: 'The central bank announced a quarterly monetary policy update.',
  },
];

const TRAINED_NOISE_FLOOR = 0.20;
const RAW_NOISE_FLOOR = 0.89;

function verdictForDelta(aboveFloor) {
  if (aboveFloor >= 0.35) return 'Clear semantic match above background';
  if (aboveFloor >= 0.16) return 'Moderate topical overlap';
  return 'Distinct / near unrelated floor';
}

export default function SimilarityComparePanel({ dim, onShowcaseError }) {
  const [textA, setTextA] = useState(PRESETS[0].textA);
  const [textB, setTextB] = useState(PRESETS[0].textB);
  const [mode, setMode] = useState('query');
  const [includeBaseline, setIncludeBaseline] = useState(true);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runCompare = async () => {
    const a = textA.trim();
    const b = textB.trim();
    if (!a || !b) return;

    setLoading(true);
    setError(null);
    try {
      const res = await compareTexts({
        text_a: a,
        text_b: b,
        mode,
        dim,
        include_baseline: includeBaseline,
      });
      setResult(res);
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

  const trainedAbove = result ? result.trained_cosine - TRAINED_NOISE_FLOOR : 0;
  const rawAbove =
    result && result.baseline_cosine !== null && result.baseline_cosine !== undefined
      ? result.baseline_cosine - RAW_NOISE_FLOOR
      : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] bg-[#F4F0E4] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTextA(p.textA);
                  setTextB(p.textB);
                  setMode(p.mode);
                }}
                className="rounded-full bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-[#1A1915] transition-colors hover:bg-[#F2C94C]"
              >
                {p.label}
              </button>
            ))}
          </div>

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

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6B675C]">
              Sentence / Text A
            </label>
            <textarea
              rows={3}
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
              className="mt-2 w-full rounded-2xl bg-white p-4 text-sm text-[#1A1915] outline-2 outline-transparent focus:outline-[#F2C94C]"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6B675C]">
              Sentence / Text B
            </label>
            <textarea
              rows={3}
              value={textB}
              onChange={(e) => setTextB(e.target.value)}
              className="mt-2 w-full rounded-2xl bg-white p-4 text-sm text-[#1A1915] outline-2 outline-transparent focus:outline-[#F2C94C]"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-2.5 text-sm text-[#3F3D36]">
            <input
              type="checkbox"
              checked={includeBaseline}
              onChange={(e) => setIncludeBaseline(e.target.checked)}
              className="h-4 w-4 accent-[#C98A04]"
            />
            Show Pretrained ModernBERT reference bar alongside
          </label>

          <button
            type="button"
            disabled={loading}
            onClick={runCompare}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#F2C94C] px-7 py-3 text-sm font-semibold text-[#1A1915] transition-colors hover:bg-[#E3B534] disabled:opacity-60"
          >
            <span>{loading ? 'Computing...' : `Compare Similarity (${dim}d)`}</span>
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-2xl bg-[#FEF9E7] px-4 py-3 text-sm text-[#1A1915]">
            {error}
          </p>
        )}
      </div>

      {result && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="rounded-[28px] bg-[#F4F0E4] p-7 md:col-span-7">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6B675C]">
                Cosine vs. Unrelated Floor ({result.dim}d)
              </span>
              <span className="font-mono text-xs text-[#6B675C]">
                {result.latency_ms} ms
              </span>
            </div>

            <div className="mt-6 space-y-7">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#1A1915]">Clarion-E1</span>
                  <span className="font-display text-2xl font-semibold text-[#9A6700]">
                    {result.trained_cosine.toFixed(4)}
                  </span>
                </div>
                <div className="relative mt-2.5 h-3.5 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#F2C94C] transition-all duration-500"
                    style={{
                      width: `${Math.max(0, Math.min(100, result.trained_cosine * 100))}%`,
                    }}
                  />
                  <div
                    title="Clarion-E1 unrelated floor (~0.20)"
                    className="absolute top-0 bottom-0 w-0.5 bg-[#1A1915]"
                    style={{ left: `${TRAINED_NOISE_FLOOR * 100}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#6B675C]">Unrelated floor: ~0.20</span>
                  <span className="rounded-full bg-[#F2C94C] px-2.5 py-0.5 font-mono font-semibold text-[#1A1915]">
                    {trainedAbove >= 0 ? `+${trainedAbove.toFixed(2)}` : trainedAbove.toFixed(2)} above floor · {verdictForDelta(trainedAbove)}
                  </span>
                </div>
              </div>

              {result.baseline_cosine !== null && result.baseline_cosine !== undefined && (
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#6B675C]">
                      Pretrained ModernBERT Base
                    </span>
                    <span className="font-display text-2xl font-semibold text-[#6B675C]">
                      {result.baseline_cosine.toFixed(4)}
                    </span>
                  </div>
                  <div className="relative mt-2.5 h-3.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-[#C9C2B2] transition-all duration-500"
                      style={{
                        width: `${Math.max(0, Math.min(100, result.baseline_cosine * 100))}%`,
                      }}
                    />
                    <div
                      title="Pretrained MLM background floor (~0.89)"
                      className="absolute top-0 bottom-0 w-0.5 bg-[#1A1915]"
                      style={{ left: `${RAW_NOISE_FLOOR * 100}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#6B675C]">Background floor: ~0.89</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono font-medium text-[#6B675C]">
                      {rawAbove >= 0 ? `+${rawAbove.toFixed(2)}` : rawAbove.toFixed(2)} above floor
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[28px] bg-[#181715] p-7 text-white md:col-span-5">
            <span className="font-mono text-xs uppercase tracking-wider text-white/60">
              Matryoshka Stability Curve
            </span>
            <div className="mt-6 space-y-4">
              {SITE_CONFIG.dims.map((d) => {
                const val = result.matryoshka_curve?.[String(d)] ?? 0;
                const active = d === result.dim;
                return (
                  <div key={d} className="flex items-center gap-3">
                    <span
                      className={`w-11 font-mono text-xs ${
                        active ? 'font-bold text-[#F2C94C]' : 'text-white/60'
                      }`}
                    >
                      {d}d
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          active ? 'bg-[#F2C94C]' : 'bg-white/65'
                        }`}
                        style={{ width: `${Math.max(0, Math.min(100, val * 100))}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-mono text-xs font-semibold text-white">
                      {Number(val).toFixed(4)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 text-xs leading-relaxed text-white/65">
              Watch how calmly the score holds together even when sliced down to 64 numbers.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

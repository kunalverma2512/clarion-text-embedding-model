import { useEffect, useState } from 'react';
import SectionBand from '../components/common/SectionBand';
import SectionHeader from '../components/common/SectionHeader';
import ShowcaseModeNotice from '../components/common/ShowcaseModeNotice';
import DimensionSelector from '../components/playground/DimensionSelector';
import SimilarityComparePanel from '../components/playground/SimilarityComparePanel';
import SemanticSearchPanel from '../components/playground/SemanticSearchPanel';
import TokenInspectorPanel from '../components/playground/TokenInspectorPanel';
import { getHealth } from '../api/client';

const GUIDED_TIPS = [
  {
    title: 'Try meaning with zero shared words',
    detail:
      'Tap "Zero-Word Overlap" in Similarity Compare and see how far above its ~0.20 unrelated floor Clarion-E1 lands.',
  },
  {
    title: 'Shrink vectors twelve times live',
    detail:
      'Drop from 768d straight to 64d inside Semantic Search and watch the same best answers stay near the top.',
  },
  {
    title: 'Peek under the tokenizer hood',
    detail:
      'Switch to Token Inspector to see the "query:" prefix, subword pieces, and every 1/0 mask bit before pooling.',
  },
];

export default function PlaygroundPage() {
  const [tab, setTab] = useState('compare');
  const [dim, setDim] = useState(768);
  const [health, setHealth] = useState(null);
  const [showcaseMsg, setShowcaseMsg] = useState(null);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((res) => {
        if (!active) return;
        setHealth(res);
        if (!res.live_inference_enabled) {
          setShowcaseMsg(
            'Backend is currently running in Showcase Mode (LIVE_INFERENCE_ENABLED=false).'
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setShowcaseMsg(
          'FastAPI backend is not reachable at /api/v1. Run `make api` locally to run live inference with Clarion-E1.'
        );
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#FCFBF7]">
      <SectionBand tone="canvas" size="hero">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="LIVE EMBEDDING STUDIO"
            title="Type two sentences."
            mutedSuffix="See how Clarion-E1 reads them."
            lead="This is the part where ideas stop being diagrams and start moving. Test paraphrases, search passages across five vector sizes, or open the tokenizer and inspect every piece."
          />

          {health && (
            <div className="shrink-0 rounded-full bg-[#F4F0E4] px-5 py-2.5 font-mono text-xs text-[#1A1915]">
              Device: <strong>{health.device}</strong> · Mode:{' '}
              <strong
                className={
                  health.live_inference_enabled ? 'text-[#9A6700]' : 'text-[#6B675C]'
                }
              >
                {health.mode}
              </strong>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full bg-[#F4F0E4] p-1.5">
            {[
              { id: 'compare', label: 'Similarity Compare' },
              { id: 'search', label: 'Semantic Search' },
              { id: 'inspect', label: 'Token Inspector' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                  tab === item.id
                    ? 'bg-[#1A1915] text-[#F2C94C]'
                    : 'text-[#6B675C] hover:text-[#1A1915]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab !== 'inspect' && <DimensionSelector dim={dim} onChange={setDim} />}
        </div>

        {showcaseMsg && (
          <div className="mt-6">
            <ShowcaseModeNotice detail={showcaseMsg} />
          </div>
        )}
      </SectionBand>

      <SectionBand tone="canvas" size="compact">
        {tab === 'compare' && (
          <SimilarityComparePanel dim={dim} onShowcaseError={setShowcaseMsg} />
        )}
        {tab === 'search' && (
          <SemanticSearchPanel dim={dim} onShowcaseError={setShowcaseMsg} />
        )}
        {tab === 'inspect' && <TokenInspectorPanel onShowcaseError={setShowcaseMsg} />}
      </SectionBand>

      <SectionBand tone="canvas" size="default">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6700]">
          Fun Things to Try
        </p>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {GUIDED_TIPS.map((tip, i) => (
            <div key={tip.title} className="rounded-[24px] bg-[#F4F0E4] p-6">
              <span className="font-mono text-xs font-semibold text-[#9A6700]">
                0{i + 1}
              </span>
              <h3 className="font-display mt-2 text-lg font-semibold text-[#1A1915]">
                {tip.title}
              </h3>
              <p className="mt-2 text-sm leading-[1.7] text-[#3F3D36]">
                {tip.detail}
              </p>
            </div>
          ))}
        </div>
      </SectionBand>
    </div>
  );
}

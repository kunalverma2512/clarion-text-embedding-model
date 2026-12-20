import { useEffect, useState } from 'react';
import SectionBand from '../components/common/SectionBand';
import SectionHeader from '../components/common/SectionHeader';
import ShowcaseModeNotice from '../components/common/ShowcaseModeNotice';
import ProjectionCanvas from '../components/vectorSpace/ProjectionCanvas';
import SpaceExplainerSection from '../components/vectorSpace/SpaceExplainerSection';
import { project2D } from '../api/client';
import { SITE_CONFIG } from '../content/siteConfig';

const DEFAULT_CUSTOM_TEXT = [
  'Cooking :: How do I boil pasta without sticking?',
  'Cooking :: Simmer fresh tomato sauce with garlic and olive oil.',
  'Finance :: Central banks raise rates to slow inflation.',
  'Finance :: Corporate bond yields move inversely to bond prices.',
  'Astronomy :: Saturn has icy rings orbiting above its equator.',
  'Algorithms :: Binary search cuts a sorted array in half each step.',
].join('\n');

export default function VectorSpacePage() {
  const [dim, setDim] = useState(768);
  const [source, setSource] = useState('showcase_before_after');
  const [customInput, setCustomInput] = useState(DEFAULT_CUSTOM_TEXT);
  const [projection, setProjection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadShowcase = async (targetDim) => {
    setLoading(true);
    setError(null);
    try {
      const res = await project2D({
        source: 'showcase_before_after',
        dim: Number(targetDim),
      });
      setProjection(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (source === 'showcase_before_after') {
      loadShowcase(dim);
    }
  }, [dim, source]);

  const runCustomProjection = async () => {
    const lines = customInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 3) {
      setError(new Error('Please enter at least 3 lines to compute 2D PCA.'));
      return;
    }

    const texts = [];
    const topics = [];
    for (const line of lines) {
      const parts = line.split('::');
      if (parts.length >= 2) {
        topics.push(parts[0].trim());
        texts.push(parts.slice(1).join('::').trim());
      } else {
        topics.push('Custom');
        texts.push(line);
      }
    }

    setLoading(true);
    setError(null);
    try {
      const res = await project2D({
        source: 'custom_live',
        dim: Number(dim),
        texts,
        topics,
      });
      setProjection(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FCFBF7]">
      <SectionBand tone="canvas" size="hero">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="2D VECTOR SPACE EXPLORER"
            title="See how sentences"
            mutedSuffix="find their neighbors."
            lead="Numbers become much easier to love when you can actually see them. Hover any sentence across both charts — or type your own list — to watch semantic neighborhoods form in 2D."
          />

          <div className="inline-flex rounded-full bg-[#F4F0E4] p-1">
            {SITE_CONFIG.dims.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDim(d)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  dim === d ? 'bg-[#F2C94C] text-[#1A1915]' : 'text-[#6B675C] hover:text-[#1A1915]'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 inline-flex rounded-full bg-[#F4F0E4] p-1.5">
          <button
            type="button"
            onClick={() => setSource('showcase_before_after')}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
              source === 'showcase_before_after'
                ? 'bg-[#1A1915] text-[#F2C94C]'
                : 'text-[#6B675C] hover:text-[#1A1915]'
            }`}
          >
            Pre-computed Showcase
          </button>
          <button
            type="button"
            onClick={() => setSource('custom_live')}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
              source === 'custom_live'
                ? 'bg-[#1A1915] text-[#F2C94C]'
                : 'text-[#6B675C] hover:text-[#1A1915]'
            }`}
          >
            Custom Live Sentences
          </button>
        </div>

        {source === 'custom_live' && (
          <div className="mt-6 rounded-[26px] bg-[#F4F0E4] p-6">
            <p className="font-mono text-xs uppercase text-[#6B675C]">
              Write 3 to 32 lines (optional format: Topic :: Sentence)
            </p>
            <textarea
              rows={6}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="mt-2.5 w-full rounded-2xl bg-white p-4 font-mono text-xs text-[#1A1915] outline-2 outline-transparent focus:outline-[#F2C94C]"
            />
            <button
              type="button"
              disabled={loading}
              onClick={runCustomProjection}
              className="mt-4 rounded-full bg-[#F2C94C] px-6 py-2.5 text-sm font-semibold text-[#1A1915] hover:bg-[#E3B534] disabled:opacity-60"
            >
              {loading ? 'Projecting...' : `Project Custom Sentences (${dim}d)`}
            </button>
          </div>
        )}
      </SectionBand>

      <SectionBand tone="canvas" size="compact">
        {error ? (
          error.isShowcaseOnly ? (
            <ShowcaseModeNotice detail={error.message} />
          ) : (
            <div className="rounded-[24px] bg-[#FEF9E7] p-5 text-sm text-[#1A1915]">
              {error.message || 'Unable to load 2D projection. Start FastAPI (`make api`).'}
            </div>
          )
        ) : loading && !projection ? (
          <p className="font-mono text-sm text-[#6B675C]">Computing PCA projection...</p>
        ) : (
          <ProjectionCanvas projection={projection} />
        )}
      </SectionBand>

      <SectionBand tone="canvas" size="default">
        <SpaceExplainerSection />
      </SectionBand>
    </div>
  );
}

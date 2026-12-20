import { useEffect, useState } from 'react';
import SectionBand from '../components/common/SectionBand';
import SectionHeader from '../components/common/SectionHeader';
import BeforeAfterTable from '../components/benchmarks/BeforeAfterTable';
import MatryoshkaCurveSection from '../components/benchmarks/MatryoshkaCurveSection';
import ShowcasePairsAudit from '../components/benchmarks/ShowcasePairsAudit';
import { getBenchmarks } from '../api/client';
import { LANDING_CONTENT } from '../content/landingContent';

const FALLBACK_HEADLINE = [
  { key: 'sts_spearman', label: 'STS-B Spearman', better_direction: 'higher', baseline: 0.4255, trained: 0.7718, delta: 0.3462 },
  { key: 'anisotropy', label: 'Anisotropy', better_direction: 'lower', baseline: 0.9209, trained: 0.2619, delta: -0.6589 },
  { key: 'alignment', label: 'Alignment', better_direction: 'lower', baseline: 0.0409, trained: 0.2312, delta: 0.1904 },
  { key: 'uniformity', label: 'Uniformity', better_direction: 'lower', baseline: -0.3145, trained: -2.8559, delta: -2.5414 },
  { key: 'recall@1', label: 'Recall@1', better_direction: 'higher', baseline: 0.0267, trained: 0.2678, delta: 0.2411 },
  { key: 'recall@5', label: 'Recall@5', better_direction: 'higher', baseline: 0.11, trained: 0.7639, delta: 0.6539 },
  { key: 'recall@10', label: 'Recall@10', better_direction: 'higher', baseline: 0.165, trained: 0.9439, delta: 0.7789 },
  { key: 'mrr@10', label: 'MRR@10', better_direction: 'higher', baseline: 0.0694, trained: 0.4935, delta: 0.4241 },
  { key: 'ndcg@10', label: 'NDCG@10', better_direction: 'higher', baseline: 0.0877, trained: 0.5979, delta: 0.5103 },
];

const FALLBACK_PER_DIM = Object.fromEntries(
  LANDING_CONTENT.matryoshkaTiers.map((d) => [
    String(d.dim),
    {
      dim: d.dim,
      sts_spearman: Number(d.sts),
      anisotropy: Number(d.anisotropy),
      'recall@1': d.dim === 768 ? 0.2678 : d.dim === 512 ? 0.2711 : d.dim === 256 ? 0.2661 : d.dim === 128 ? 0.2511 : 0.2461,
      'recall@5': d.dim === 768 ? 0.7639 : d.dim === 512 ? 0.7656 : d.dim === 256 ? 0.7561 : d.dim === 128 ? 0.7661 : 0.7367,
      'recall@10': parseFloat(d.recall10) / 100,
      'mrr@10': Number(d.mrr10),
      'ndcg@10': Number(d.ndcg10),
    },
  ])
);

export default function BenchmarksPage() {
  const [data, setData] = useState(null);
  const [offlineNote, setOfflineNote] = useState(false);

  useEffect(() => {
    let active = true;
    getBenchmarks()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setOfflineNote(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const headlineRows = data?.headline_comparison || FALLBACK_HEADLINE;
  const perDim = data?.trained?.per_dim || FALLBACK_PER_DIM;
  const showcasePairs = data?.showcase_pairs_comparison || [];

  return (
    <div className="bg-[#FCFBF7]">
      <SectionBand tone="canvas" size="hero">
        <SectionHeader
          eyebrow="VERIFIED BENCHMARKS"
          title="Numbers you can hover,"
          mutedSuffix="test, and trust."
          lead="Every score below comes from unseen test sets — 1,379 human-rated sentence pairs and 300 questions searched over 3,000 passages. Nothing cherry-picked, nothing hidden."
        />
        {offlineNote && (
          <p className="mt-5 inline-block rounded-full bg-[#FEF9E7] px-5 py-2 font-mono text-xs text-[#9A6700]">
            FastAPI offline — showing archived summary numbers. Run `make api` to load all 12 diagnostic pairs.
          </p>
        )}
      </SectionBand>

      <SectionBand tone="canvas" size="compact">
        <MatryoshkaCurveSection perDim={perDim} />
      </SectionBand>

      <SectionBand tone="canvas" size="default">
        <h3 className="font-display mb-6 text-3xl font-semibold tracking-[-0.02em] text-[#1A1915]">
          All 9 metrics, side by side (768d)
        </h3>
        <BeforeAfterTable rows={headlineRows} />
      </SectionBand>

      {showcasePairs.length > 0 && (
        <SectionBand tone="canvas" size="default">
          <h3 className="font-display mb-6 text-3xl font-semibold tracking-[-0.02em] text-[#1A1915]">
            Twelve everyday pairs up close
          </h3>
          <ShowcasePairsAudit pairs={showcasePairs} />
        </SectionBand>
      )}
    </div>
  );
}

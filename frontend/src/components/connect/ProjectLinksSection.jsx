import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const ARTIFACT_LINKS = [
  {
    title: 'Interactive Embedding Lab',
    desc: 'Type your own sentences, watch similarity beside its noise floor, and inspect real tokenization.',
    to: '/lab',
  },
  {
    title: '9-Chapter Learning Guide',
    desc: 'The whole journey from counting words to ModernBERT, InfoNCE, Matryoshka, and RAG.',
    to: '/docs',
  },
  {
    title: 'Interactive Benchmarks & Runs',
    desc: 'Hover Matryoshka curves, explore linked 2D PCA plots, and walk through all 10 logged runs.',
    to: '/benchmarks',
  },
];

export default function ProjectLinksSection() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
      {ARTIFACT_LINKS.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="group rounded-[24px] bg-[#F4F0E4] p-7 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_28px_rgba(26,25,21,0.06)]"
        >
          <h3 className="font-display text-xl font-semibold text-[#1A1915] group-hover:text-[#9A6700]">
            {item.title}
          </h3>
          <p className="mt-2.5 text-sm leading-[1.7] text-[#3F3D36]">{item.desc}</p>
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#9A6700]">
            Explore <ArrowRight size={13} />
          </span>
        </Link>
      ))}
    </div>
  );
}

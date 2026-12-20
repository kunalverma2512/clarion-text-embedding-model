import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DOCS_CHAPTERS } from '../../content/docsChapters';

export default function ChapterPagination({ activeSlug }) {
  const index = DOCS_CHAPTERS.findIndex((c) => c.slug === activeSlug);
  const prev = index > 0 ? DOCS_CHAPTERS[index - 1] : null;
  const next = index < DOCS_CHAPTERS.length - 1 ? DOCS_CHAPTERS[index + 1] : null;

  return (
    <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2">
      {prev ? (
        <Link
          to={`/docs/${prev.slug}`}
          className="rounded-[24px] bg-[#F4F0E4] p-6 transition-colors hover:bg-[#e8e2d0]"
        >
          <span className="flex items-center gap-1.5 font-mono text-xs text-[#6B675C]">
            <ArrowLeft size={14} /> Previous Chapter
          </span>
          <p className="mt-2 font-semibold text-[#1A1915]">
            {prev.number}. {prev.title}
          </p>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          to={`/docs/${next.slug}`}
          className="rounded-[24px] bg-[#F2C94C] p-6 text-right text-[#1A1915] transition-colors hover:bg-[#E3B534]"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1A1915]/75">
            Next Chapter <ArrowRight size={14} />
          </span>
          <p className="mt-2 font-semibold text-[#1A1915]">
            {next.number}. {next.title}
          </p>
        </Link>
      ) : (
        <Link
          to="/lab"
          className="rounded-[24px] bg-[#181715] p-6 text-right text-white transition-colors hover:bg-[#3F3D36]"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#F2C94C]">
            Finished All 9 Chapters <ArrowRight size={14} />
          </span>
          <p className="mt-2 font-semibold">Experiment in the Live Lab</p>
        </Link>
      )}
    </div>
  );
}

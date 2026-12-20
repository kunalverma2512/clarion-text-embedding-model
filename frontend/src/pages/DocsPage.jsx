import { useParams, Navigate } from 'react-router-dom';
import DocsSidebar from '../components/docs/DocsSidebar';
import DocsArticle from '../components/docs/DocsArticle';
import ChapterPagination from '../components/docs/ChapterPagination';
import { MediaSlot, BlurReveal } from '../components/common/MotionPrimitives';
import { DOCS_CHAPTERS } from '../content/docsChapters';

export default function DocsPage() {
  const { slug } = useParams();
  const activeSlug = slug || DOCS_CHAPTERS[0].slug;
  const chapter = DOCS_CHAPTERS.find((c) => c.slug === activeSlug);

  if (!chapter) {
    return <Navigate to={`/docs/${DOCS_CHAPTERS[0].slug}`} replace />;
  }

  return (
    <div className="bg-[#FCFBF7] pb-24 pt-24">
      <div className="mx-auto max-w-[1400px] px-3 sm:px-5">
        <MediaSlot
          variant="card-obsidian"
          slotLabel={`Chapter ${chapter.number} Visual`}
          className="rounded-[28px] px-6 py-16 sm:px-14 sm:py-24"
        >
          <BlurReveal className="max-w-4xl">
            <span className="inline-block rounded-full bg-[#F2C94C] px-3.5 py-1 font-mono text-xs font-semibold text-[#1A1915]">
              Chapter {chapter.number} of {DOCS_CHAPTERS.length} · {chapter.readTime}
            </span>
            <h1 className="font-display mt-5 text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl lg:text-6xl">
              {chapter.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-[1.7] text-white/82 sm:text-lg">
              {chapter.summary}
            </p>
          </BlurReveal>
        </MediaSlot>
      </div>

      <div className="mx-auto mt-16 max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <DocsSidebar activeSlug={chapter.slug} />
          </div>
          <div className="lg:col-span-8">
            <DocsArticle chapter={chapter} />
            <ChapterPagination activeSlug={chapter.slug} />
          </div>
        </div>
      </div>
    </div>
  );
}

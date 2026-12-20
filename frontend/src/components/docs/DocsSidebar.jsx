import { NavLink } from 'react-router-dom';
import { DOCS_CHAPTERS } from '../../content/docsChapters';

export default function DocsSidebar({ activeSlug }) {
  const activeIdx = DOCS_CHAPTERS.findIndex((c) => c.slug === activeSlug);
  const progress = Math.round(((activeIdx + 1) / DOCS_CHAPTERS.length) * 100);

  return (
    <aside className="lg:sticky lg:top-28">
      <div className="rounded-[26px] bg-[#F4F0E4] p-5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1A1915]">
            9 Chapters
          </p>
          <span className="font-mono text-xs font-semibold text-[#9A6700]">{progress}%</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-[#F2C94C] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <nav className="mt-5 space-y-1" aria-label="Documentation Chapters">
          {DOCS_CHAPTERS.map((chapter) => {
            const isActive = chapter.slug === activeSlug;
            return (
              <NavLink
                key={chapter.slug}
                to={`/docs/${chapter.slug}`}
                className={`block rounded-2xl px-3.5 py-2.5 text-sm leading-snug transition-colors ${
                  isActive
                    ? 'bg-white font-semibold text-[#1A1915] shadow-[0_2px_8px_rgba(26,25,21,0.06)]'
                    : 'text-[#3F3D36] hover:bg-white/65 hover:text-[#1A1915]'
                }`}
              >
                <span className="mr-2 font-mono text-xs text-[#9A6700]">
                  {chapter.number}
                </span>
                {chapter.title}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

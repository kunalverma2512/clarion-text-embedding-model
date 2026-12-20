import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ArrowRight } from 'lucide-react';
import { DOCS_CHAPTERS } from '../../content/docsChapters';
import { BlurReveal, ClarionMark, CLARION_EASE } from '../common/MotionPrimitives';

export default function YellowHandbookDirectorySection() {
  const [modalChapter, setModalChapter] = useState(null);

  return (
    <section className="flex min-h-[100svh] w-full flex-col justify-center bg-[#FCFBF7] px-2.5 py-12 sm:px-5">
      <div className="mx-auto w-full max-w-[1440px] rounded-[32px] bg-[#F2C94C] px-6 py-20 text-[#1A1915] sm:px-14 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-2.5">
            <ClarionMark size={26} bgColor="#1A1915" strokeColor="#FCFBF7" accentColor="#F2C94C" />
            <span className="font-display text-lg font-semibold text-[#1A1915]">
              Clarion Learning Guide
            </span>
          </div>

          <BlurReveal className="mt-6 max-w-3xl">
            <h2 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-[#1A1915] sm:text-6xl">
              Nine chapters written like a friend walking you through the whole field.
            </h2>
          </BlurReveal>

          <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
            {DOCS_CHAPTERS.map((chapter) => (
              <button
                key={chapter.slug}
                type="button"
                onClick={() => setModalChapter(chapter)}
                className="group flex items-center justify-between gap-4 border-b border-[#1A1915]/15 py-5 text-left transition-colors hover:border-[#1A1915]/50"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1A1915] font-mono text-sm font-semibold text-[#F2C94C] transition-transform duration-200 group-hover:scale-105">
                    {chapter.number}
                  </span>
                  <div>
                    <p className="text-base font-semibold leading-snug text-[#1A1915]">
                      {chapter.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#1A1915]/70">{chapter.readTime}</p>
                  </div>
                </div>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#1A1915] transition-transform duration-200 group-hover:rotate-90">
                  <Plus size={15} />
                </span>
              </button>
            ))}

            <Link
              to="/runs"
              className="group flex items-center justify-between gap-4 border-b border-[#1A1915]/15 py-5 transition-colors hover:border-[#1A1915]/50"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white font-mono text-xs font-semibold text-[#1A1915]">
                  10
                </span>
                <div>
                  <p className="text-base font-semibold text-[#1A1915]">
                    Explore All 10 Logged Runs
                  </p>
                  <p className="mt-0.5 text-xs text-[#1A1915]/70">
                    Apple M4 sanity check to NVIDIA A100 telemetry
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#1A1915] px-4 py-1.5 text-xs font-medium text-white">
                Open Monitor
              </span>
            </Link>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modalChapter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setModalChapter(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: CLARION_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-[28px] bg-[#F4F0E4] p-7 text-[#1A1915] shadow-2xl sm:p-9"
            >
              <button
                type="button"
                onClick={() => setModalChapter(null)}
                aria-label="Close chapter preview"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1A1915] hover:bg-[#e7e2d5]"
              >
                <X size={16} />
              </button>

              <span className="inline-block rounded-full bg-[#F2C94C] px-3 py-1 font-mono text-xs font-semibold text-[#1A1915]">
                Chapter {modalChapter.number} · {modalChapter.readTime}
              </span>

              <h3 className="font-display mt-5 text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#1A1915]">
                {modalChapter.title}
              </h3>

              <p className="mt-4 text-base leading-[1.7] text-[#3F3D36]">
                {modalChapter.summary}
              </p>

              <div className="mt-6 rounded-2xl bg-white p-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A6700]">
                  Inside this chapter
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#1A1915]">
                  {modalChapter.sections.map((sec) => (
                    <li key={sec.heading} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9A404]" />
                      <span>{sec.heading}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setModalChapter(null)}
                  className="text-sm font-medium text-[#6B675C] hover:text-[#1A1915]"
                >
                  Close
                </button>
                <Link
                  to={`/docs/${modalChapter.slug}`}
                  onClick={() => setModalChapter(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1A1915] px-6 py-3 text-sm font-medium text-white hover:bg-[#3F3D36]"
                >
                  <span>Read Full Chapter</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

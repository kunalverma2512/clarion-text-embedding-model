import { Link } from 'react-router-dom';
import { Mail, Github, Linkedin } from 'lucide-react';
import { SITE_CONFIG } from '../../content/siteConfig';
import { ClarionMark } from '../common/MotionPrimitives';

export default function Footer() {
  const { author } = SITE_CONFIG;

  return (
    <footer className="relative w-full overflow-hidden bg-[#FCFBF7] pt-10">
      <div className="rounded-t-[48px] bg-[#F2C94C] px-3 pt-16 sm:rounded-t-[76px] sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-[1360px] overflow-hidden rounded-t-[32px] bg-[#F4F0E4] px-6 pt-12 sm:px-12 sm:pt-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2.5">
                <ClarionMark size={32} />
                <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#1A1915]">
                  Clarion
                  <sup className="ml-0.5 font-mono text-[10px] font-semibold text-[#9A6700]">
                    E1
                  </sup>
                </span>
              </div>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#6B675C]">
                Open text-embedding research · ModernBERT-base (149M) · 125,000 curated triplets
              </p>

              <h3 className="font-display mt-8 text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1A1915] sm:text-4xl">
                Built so you understand it once
                <br />
                and carry it with you.
              </h3>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/lab"
                  className="inline-flex items-center gap-3 rounded-full bg-[#1A1915] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#3F3D36]"
                >
                  <span>Try Live Lab</span>
                  <span className="h-2 w-2 rounded-full bg-[#F2C94C]" />
                </Link>
                <Link
                  to="/docs"
                  className="inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-medium text-[#1A1915] transition-colors hover:bg-[#FEF9E7]"
                >
                  Read 9 Chapters →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-display text-2xl font-medium leading-[1.36] tracking-[-0.02em] text-[#6B675C] sm:text-[26px]">
                Good engineering feels generous when you read it.{' '}
                <span className="text-[#1A1915]">
                  Everything inside Clarion-E1 — weights, math, curves, and mistakes worth learning from — is open right here.
                </span>
              </p>

              <div className="mt-8 flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1A1915] font-display text-base font-semibold text-[#F2C94C]">
                  KV
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1A1915]">{author.name}</p>
                  <p className="text-xs text-[#6B675C]">{author.institution}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${author.email}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#1A1915] transition-colors hover:bg-[#1A1915] hover:text-white"
                >
                  <Mail size={15} />
                  <span>Mail</span>
                </a>
                <a
                  href={author.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#1A1915] transition-colors hover:bg-[#1A1915] hover:text-white"
                >
                  <Linkedin size={15} />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={author.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#1A1915] transition-colors hover:bg-[#1A1915] hover:text-white"
                >
                  <Github size={15} />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-10 border-t border-[#E7E2D5] pt-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B675C]">
                Project Snapshot
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5 font-mono text-xs text-[#3F3D36]">
                <span className="rounded-full bg-white px-3.5 py-1.5">v1_trained · 1,952 steps</span>
                <span className="rounded-full bg-white px-3.5 py-1.5">23 ML tests · 3 API tests</span>
                <span className="rounded-full bg-white px-3.5 py-1.5">768d → 64d Matryoshka</span>
              </div>
            </div>

            <div className="md:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B675C]">
                Navigation
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-6">
                {[
                  { label: 'Live Lab', to: '/lab' },
                  { label: '9-Chapter Guide', to: '/docs' },
                  { label: 'Benchmarks', to: '/benchmarks' },
                  { label: 'Vector Space', to: '/space' },
                  { label: 'Training Runs', to: '/runs' },
                  { label: 'About & Emblem', to: '/about' },
                  { label: 'Connect', to: '/connect' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="font-display inline-flex items-center gap-2 text-lg font-medium text-[#1A1915] transition-colors hover:text-[#9A6700]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D9A404]" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-12 text-xs text-[#6B675C]">
            © 2026 Clarion-E1 · Built with care by {author.name}.
          </p>

          <div className="mt-6 select-none overflow-hidden" aria-hidden="true">
            <svg viewBox="0 0 1200 220" className="block w-full translate-y-[12%]">
              <text
                x="600"
                y="196"
                textAnchor="middle"
                fill="#E3B534"
                fontFamily="Google Sans, Roboto, sans-serif"
                fontWeight="700"
                fontSize="248"
                letterSpacing="-8"
              >
                clarion
              </text>
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}

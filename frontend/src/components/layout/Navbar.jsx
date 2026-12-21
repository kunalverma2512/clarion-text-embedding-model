import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../../content/siteConfig';
import { getHealth } from '../../api/client';
import { ClarionMark, CLARION_EASE } from '../common/MotionPrimitives';

function GitHubMark({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5C5.648.5.5 5.648.5 12c0 5.084 3.292 9.398 7.86 10.92.575.106.785-.25.785-.556 0-.274-.01-1-.015-1.963-3.197.695-3.872-1.54-3.872-1.54-.523-1.328-1.277-1.682-1.277-1.682-1.044-.714.079-.7.079-.7 1.154.082 1.762 1.186 1.762 1.186 1.026 1.758 2.692 1.25 3.348.956.104-.743.402-1.25.73-1.537-2.553-.29-5.237-1.276-5.237-5.68 0-1.255.448-2.28 1.183-3.084-.118-.29-.513-1.46.112-3.043 0 0 .965-.309 3.162 1.178a10.99 10.99 0 0 1 2.88-.387c.977.005 1.962.132 2.88.387 2.195-1.487 3.159-1.178 3.159-1.178.627 1.583.232 2.753.114 3.043.737.804 1.182 1.829 1.182 3.084 0 4.415-2.688 5.387-5.249 5.672.413.355.781 1.057.781 2.13 0 1.538-.014 2.778-.014 3.155 0 .309.208.668.791.555C20.211 21.394 23.5 17.082 23.5 12 23.5 5.648 18.352.5 12 .5Z" />
    </svg>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [healthMode, setHealthMode] = useState(null);
  const { pathname } = useLocation();

  const onLabPage = pathname === '/lab';

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((res) => {
        if (active) setHealthMode(res.mode);
      })
      .catch(() => {
        if (active) setHealthMode('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const dotColor =
    healthMode === 'live'
      ? 'bg-[#F2C94C]'
      : healthMode === 'showcase_only' || healthMode === 'standby_showcase'
      ? 'bg-[#D97706]'
      : 'bg-[#A1A1AA]';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 px-4 sm:top-5 sm:px-6">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
        <div className="pointer-events-auto flex w-full items-center justify-between gap-7 rounded-full bg-white/95 px-4 py-2 shadow-[0_8px_32px_rgba(26,25,21,0.06)] backdrop-blur-md md:w-auto md:px-5 md:py-2.5">
          <Link to="/" className="flex items-center gap-2.5 text-[#1A1915] no-underline">
            <ClarionMark size={28} />
            <span className="font-display text-lg font-semibold tracking-[-0.02em] text-[#1A1915]">
              Clarion
              <sup className="ml-0.5 font-mono text-[9px] font-semibold text-[#9A6700]">
                E1
              </sup>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            {SITE_CONFIG.navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative text-[14px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'text-[#1A1915]'
                      : 'text-[#6B675C] hover:text-[#1A1915]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="mx-auto mt-0.5 block h-1 w-4 rounded-full bg-[#F2C94C]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F0E4] text-[#1A1915] transition-colors hover:bg-[#e8e2d0] md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <div className="pointer-events-auto hidden items-center gap-2.5 md:flex">
          <a
            href={SITE_CONFIG.author.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Clarion-E1 repository on GitHub"
            className="group inline-flex items-center gap-2.5 rounded-full bg-white/95 py-1.5 pl-2 pr-4 text-sm font-semibold text-[#1A1915] shadow-[0_8px_28px_rgba(26,25,21,0.10)] ring-1 ring-[#1A1915]/10 backdrop-blur-md transition-all duration-200 hover:scale-[1.02] hover:bg-[#FEF9E7] hover:ring-[#F2C94C]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1A1915] text-[#F2C94C] transition-colors group-hover:bg-[#F2C94C] group-hover:text-[#1A1915]">
              <GitHubMark size={16} />
            </span>
            <span>GitHub</span>
            <ArrowUpRight
              size={14}
              className="text-[#9A6700] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>

          {!onLabPage && (
            <Link
              to="/lab"
              className="inline-flex items-center gap-3 rounded-full bg-[#1A1915]/92 py-1.5 pl-5 pr-2 text-sm font-medium text-white shadow-[0_8px_28px_rgba(0,0,0,0.14)] backdrop-blur-md transition-all duration-200 hover:scale-[1.02] hover:bg-[#F2C94C] hover:text-[#1A1915]"
            >
              <span className="inline-flex items-center gap-1.5">
                Open Lab
                <ArrowRight size={14} />
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
              </span>
            </Link>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: CLARION_EASE }}
            className="pointer-events-auto mx-auto mt-3 max-w-[1400px] rounded-[28px] bg-white p-4 shadow-[0_20px_50px_rgba(0,0,0,0.12)] md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {SITE_CONFIG.navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `rounded-2xl px-4 py-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#FEF9E7] text-[#1A1915]'
                        : 'text-[#3F3D36] hover:bg-[#F4F0E4]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <a
                href={SITE_CONFIG.author.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-between rounded-full bg-[#1A1915] px-5 py-3.5 text-sm font-semibold text-[#F2C94C]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <GitHubMark size={16} />
                  View Repository on GitHub
                </span>
                <ArrowUpRight size={15} />
              </a>
              <Link
                to="/lab"
                className="mt-2 flex items-center justify-between rounded-full bg-[#F2C94C] px-5 py-3.5 text-sm font-semibold text-[#1A1915]"
              >
                <span>Open Live Lab</span>
                <span className="h-2 w-2 rounded-full bg-[#1A1915]" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

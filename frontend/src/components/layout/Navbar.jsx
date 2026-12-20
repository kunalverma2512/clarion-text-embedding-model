import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '../../content/siteConfig';
import { getHealth } from '../../api/client';
import { ClarionMark, CLARION_EASE } from '../common/MotionPrimitives';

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
      : healthMode === 'showcase_only'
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

        {!onLabPage && (
          <Link
            to="/lab"
            className="pointer-events-auto hidden items-center gap-3 rounded-full bg-[#1A1915]/90 py-1.5 pl-5 pr-2 text-sm font-medium text-white shadow-[0_8px_28px_rgba(0,0,0,0.14)] backdrop-blur-md transition-all duration-200 hover:scale-[1.02] hover:bg-[#F2C94C] hover:text-[#1A1915] md:inline-flex"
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

import { motion, AnimatePresence } from 'framer-motion';

export const CLARION_EASE = [0.22, 1, 0.36, 1];

/**
 * Sculptural "Aperture C" Clarion-E1 Logo Mark:
 * Two clean geometric arcs forming a focusing "C" lens aimed right at a golden focal diamond —
 * symbolizing broad human language narrowing cleanly into one sharp semantic vector.
 */
export function ClarionMark({
  size = 28,
  bgColor = '#1A1915',
  strokeColor = '#FCFBF7',
  accentColor = '#F2C94C',
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill={bgColor} />
      <path
        d="M23.5 11.2A9.2 9.2 0 1 0 23.5 24.8"
        stroke={strokeColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M20.6 14.3A5 5 0 1 0 20.6 21.7"
        stroke={accentColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="24.2"
        y="15.7"
        width="4.6"
        height="4.6"
        rx="1"
        transform="rotate(45 26.5 18)"
        fill={accentColor}
      />
    </svg>
  );
}

export function BlurReveal({
  children,
  delay = 0,
  duration = 0.85,
  y = 22,
  className = '',
  as = 'div',
}) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      initial={{ opacity: 0, filter: 'blur(8px)', y }}
      whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration, delay, ease: CLARION_EASE }}
      className={className}
    >
      {children}
    </Component>
  );
}

export function StaggerContainer({ children, className = '', stagger = 0.08, delay = 0 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
        visible: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { duration: 0.65, ease: CLARION_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function OdometerValue({ value, className = '' }) {
  return (
    <span className={`relative inline-flex overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={String(value)}
          initial={{ y: '58%', opacity: 0, filter: 'blur(5px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-58%', opacity: 0, filter: 'blur(5px)' }}
          transition={{ duration: 0.36, ease: CLARION_EASE }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const SLOT_THEMES = {
  'hero-sunlit': {
    background:
      'radial-gradient(64% 68% at 68% 42%, rgba(242, 201, 76, 0.72) 0%, rgba(196, 146, 36, 0.44) 36%, rgba(44, 41, 34, 0.88) 78%, rgba(22, 21, 18, 0.98) 100%), linear-gradient(135deg, #211f1a 0%, #4b3d1e 50%, #1b1a17 100%)',
    orb1: 'rgba(250, 224, 130, 0.56)',
    orb2: 'rgba(242, 201, 76, 0.28)',
  },
  'statement-amber': {
    background:
      'radial-gradient(58% 60% at 50% 48%, rgba(235, 186, 52, 0.46) 0%, rgba(92, 74, 34, 0.62) 48%, rgba(24, 23, 21, 0.98) 100%)',
    orb1: 'rgba(252, 226, 140, 0.36)',
    orb2: 'rgba(180, 123, 9, 0.32)',
  },
  'card-gold': {
    background:
      'radial-gradient(68% 68% at 38% 34%, rgba(242, 201, 76, 0.78) 0%, rgba(168, 122, 18, 0.58) 50%, rgba(26, 25, 21, 0.96) 100%)',
    orb1: 'rgba(254, 240, 168, 0.44)',
    orb2: 'rgba(217, 164, 4, 0.34)',
  },
  'card-warm': {
    background:
      'radial-gradient(70% 70% at 62% 35%, rgba(226, 174, 58, 0.58) 0%, rgba(128, 92, 42, 0.56) 46%, rgba(28, 26, 22, 0.96) 100%)',
    orb1: 'rgba(253, 230, 138, 0.38)',
    orb2: 'rgba(180, 123, 9, 0.30)',
  },
  'card-slate': {
    background:
      'radial-gradient(70% 70% at 65% 32%, rgba(148, 163, 184, 0.44) 0%, rgba(62, 66, 68, 0.72) 52%, rgba(24, 23, 21, 0.98) 100%)',
    orb1: 'rgba(242, 201, 76, 0.30)',
    orb2: 'rgba(148, 163, 184, 0.24)',
  },
  'card-studio': {
    background:
      'radial-gradient(66% 66% at 48% 42%, rgba(242, 201, 76, 0.44) 0%, rgba(84, 78, 62, 0.62) 48%, rgba(24, 23, 21, 0.98) 100%)',
    orb1: 'rgba(254, 243, 199, 0.28)',
    orb2: 'rgba(242, 201, 76, 0.30)',
  },
  'card-obsidian': {
    background:
      'radial-gradient(64% 64% at 32% 40%, rgba(242, 201, 76, 0.38) 0%, rgba(42, 38, 30, 0.88) 54%, rgba(16, 15, 13, 0.98) 100%)',
    orb1: 'rgba(242, 201, 76, 0.26)',
    orb2: 'rgba(180, 123, 9, 0.22)',
  },
  'cta-sunlit': {
    background:
      'radial-gradient(65% 75% at 24% 68%, rgba(242, 201, 76, 0.56) 0%, rgba(92, 74, 34, 0.68) 48%, rgba(22, 21, 18, 0.98) 100%), linear-gradient(125deg, #24211a 0%, #41361c 52%, #181715 100%)',
    orb1: 'rgba(254, 235, 150, 0.34)',
    orb2: 'rgba(242, 201, 76, 0.28)',
  },
};

export function MediaSlot({
  variant = 'card-gold',
  slotLabel,
  className = '',
  children,
}) {
  const theme = SLOT_THEMES[variant] || SLOT_THEMES['card-gold'];

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: theme.background }}
    >
      <div
        className="pointer-events-none absolute -top-24 right-[10%] h-80 w-80 rounded-full blur-3xl"
        style={{ background: theme.orb1 }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-[8%] h-80 w-80 rounded-full blur-3xl"
        style={{ background: theme.orb2 }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.11]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.65) 1px, transparent 0)',
          backgroundSize: '30px 30px',
        }}
      />

      {slotLabel && (
        <span className="pointer-events-none absolute right-5 top-5 z-10 rounded-full bg-black/30 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-white/80 backdrop-blur-md">
          Space for {slotLabel}
        </span>
      )}

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

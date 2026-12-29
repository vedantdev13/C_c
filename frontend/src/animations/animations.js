/**
 * animations.js
 * Reusable Framer Motion variant objects for page transitions and micro-interactions.
 */

/* Page transition variants — used with AnimatePresence in App.jsx */
export const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.35, ease: 'easeInOut' },
};

/* Fade-in from bottom (for cards, sections) */
export const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: 'easeOut' },
};

/* Fade-in from left */
export const fadeInLeft = {
  initial: { opacity: 0, x: -30 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.5, ease: 'easeOut' },
};

/* Scale on hover (for buttons, interactive elements) */
export const scaleOnHover = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 },
  transition: { type: 'spring', stiffness: 400, damping: 15 },
};

/* Stagger children container */
export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

/* Child item for stagger */
export const staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: 'easeOut' },
};

/* Slide in from right (for sidebar, panels) */
export const slideInRight = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 40 },
  transition: { duration: 0.3, ease: 'easeOut' },
};

/* Glow pulse (for status indicators) */
export const glowPulse = {
  animate: {
    boxShadow: [
      '0 0 10px rgba(59, 130, 246, 0.3)',
      '0 0 30px rgba(59, 130, 246, 0.6)',
      '0 0 10px rgba(59, 130, 246, 0.3)',
    ],
  },
  transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
};

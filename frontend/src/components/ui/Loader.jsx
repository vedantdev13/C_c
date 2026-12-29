/**
 * Loader Component — Gradient Ring Loader
 * Features gradient border spinner and subtle pulse text with full-screen blur support.
 */
import { motion } from 'framer-motion';

const Loader = ({ fullScreen = false, size = 44, text = 'Loading...' }) => {
  const spinner = (
    <div className="flex flex-col items-center gap-3.5">
      {/* Gradient spinning ring */}
      <motion.div
        className="rounded-full border-3 border-[#E5E7EB]"
        style={{
          width: size,
          height: size,
          borderTopColor: '#6C63FF',
          borderRightColor: '#8B5CF6',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
      />
      {text && (
        <p className="text-xs font-medium text-[#6B7280] tracking-wide animate-pulse">{text}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAFAFC]/80 backdrop-blur-md">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;

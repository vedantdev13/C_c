/**
 * Badge Component — Clean SaaS Status Pill
 * Provides subtle tint accents over clean white surfaces.
 */
import { motion } from 'framer-motion';

const variants = {
  primary: 'bg-[#EFF6FF] text-[#0057AD] border border-[#BFDBFE]',
  secondary: 'bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD]',
  success: 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]',
  danger: 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]',
  warning: 'bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]',
  yellow: 'bg-[#FEF9C3] text-[#854D0E] border border-[#FEF08A]',
  blue: 'bg-[#EFF6FF] text-[#0057AD] border border-[#BFDBFE]',
  pink: 'bg-[#FCE7F3] text-[#BE185D] border border-[#FBCFE8]',
  neutral: 'bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]',
};

const Badge = ({
  children,
  variant = 'primary',
  className = '',
  icon: Icon,
  animate = false,
  ...props
}) => {
  const variantClass = variants[variant] || variants.primary;

  const content = (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full
        font-sans tracking-wide transition-all duration-150 select-none
        ${variantClass}
        ${className}
      `}
      {...props}
    >
      {Icon && <Icon size={12} className="shrink-0" />}
      <span>{children}</span>
    </span>
  );

  if (animate) {
    return (
      <motion.span
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.15 }}
      >
        {content}
      </motion.span>
    );
  }

  return content;
};

export default Badge;


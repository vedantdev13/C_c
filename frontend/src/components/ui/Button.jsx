/**
 * Button Component — Premium SaaS Stripe/Cloudflare Style
 * Features Primary Blue (#0057AD), Secondary White (#FFFFFF), Accent Yellow (#F4C542),
 * and subtle micro-interactions.
 */
import { motion } from 'framer-motion';

const variants = {
  primary:
    'bg-[#0057AD] text-white hover:bg-[#00468C] shadow-sm border border-[#0057AD]',
  secondary:
    'bg-[#FFFFFF] text-[#0057AD] border border-[#E5E7EB] shadow-xs hover:bg-[#F0F7FF] hover:border-[#BFDBFE]',
  accent:
    'bg-[#F4C542] text-[#111827] border border-[#F4C542] shadow-xs hover:bg-[#E5B632] font-bold',
  outline:
    'bg-transparent text-[#0057AD] border border-[#0057AD]/40 hover:bg-[#EFF6FF] hover:border-[#0057AD]',
  ghost:
    'bg-transparent text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6]',
  danger:
    'bg-[#EF4444] text-white hover:bg-[#DC2626] shadow-sm border border-[#EF4444]',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-xl',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-6 py-3 text-sm rounded-xl font-bold',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) => {
  const variantClass = variants[variant] || variants.primary;
  const sizeClass = sizes[size] || sizes.md;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variantClass}
        ${sizeClass}
        inline-flex items-center justify-center gap-2
        font-medium transition-all duration-150
        disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none
        cursor-pointer select-none focus-ring
        ${className}
      `}
      whileHover={!disabled ? { y: -1 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      transition={{ duration: 0.15 }}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;


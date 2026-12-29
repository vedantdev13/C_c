/**
 * Card Component — Clean SaaS White Surface
 * Features rounded 18px corners, subtle 1px border (#E5E7EB), pure white background (#FFFFFF), and soft elevation shadow.
 */
import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hover = true,
  glow = '',
  onClick,
  ...props
}) => {
  const hasCustomBg = className.includes('bg-');
  const hasCustomBorder = className.includes('border-');

  return (
    <motion.div
      onClick={onClick}
      className={`
        ${hasCustomBg ? '' : 'bg-[#FFFFFF]'} ${hasCustomBorder ? '' : 'border border-[#E5E7EB]'} rounded-[18px] p-6
        shadow-saas
        transition-all duration-200
        ${hover ? 'hover:shadow-saas-md hover:border-[#D1D5DB] cursor-pointer' : ''}
        ${className}
      `}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      whileHover={hover ? { y: -2, transition: { duration: 0.15 } } : {}}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;


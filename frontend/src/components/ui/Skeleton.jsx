/**
 * Skeleton Component — Clean Light Shimmer Placeholder
 */
const Skeleton = ({ className = '', variant = 'rectangular', ...props }) => {
  const baseClasses = 'animate-pulse bg-[#E5E7EB] border border-[#D1D5DB]/30 select-none';
  const variantClasses =
    variant === 'circular'
      ? 'rounded-full'
      : variant === 'text'
      ? 'rounded-md h-4 w-3/4'
      : 'rounded-[18px]';

  return <div className={`${baseClasses} ${variantClasses} ${className}`} {...props} />;
};

export default Skeleton;


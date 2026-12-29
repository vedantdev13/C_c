/**
 * Input Component — Clean SaaS Form Input
 * Features white surface (#FFFFFF), subtle border (#E5E7EB), icon support, blue focus ring, and crisp typography.
 */
import { useState } from 'react';

const Input = ({
  type = 'text',
  placeholder = '',
  value,
  onChange,
  icon: Icon,
  className = '',
  id,
  ...props
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <div
      className={`
        relative flex items-center
        bg-[#FFFFFF] border rounded-xl
        transition-all duration-150 shadow-xs
        ${focused ? 'border-[#0057AD] ring-3 ring-[#0057AD]/15' : 'border-[#E5E7EB] hover:border-[#D1D5DB]'}
        ${className}
      `}
    >
      {/* Leading icon */}
      {Icon && (
        <div className="pl-3.5 text-[#9CA3AF]">
          <Icon size={16} />
        </div>
      )}

      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`
          w-full bg-transparent
          ${Icon ? 'pl-2.5' : 'pl-3.5'} pr-3.5 py-2.5
          text-[#111827] placeholder-[#9CA3AF]
          outline-none
          text-sm font-medium
        `}
        {...props}
      />
    </div>
  );
};

export default Input;


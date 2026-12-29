/**
 * Sidebar Component — Premium SaaS Vertical Navigation
 * Features pure white background (#FFFFFF), right border (#E5E7EB), Primary Blue active indicator (#0057AD), and clean icons.
 */
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, User, History, Trophy, Radio } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Contests', icon: Trophy, to: '/contests' },
  { label: 'Watch Live', icon: Radio, to: '/live' },
  { label: 'Profile', icon: User, to: '/profile' },
  { label: 'Match History', icon: History, to: '/history' },
  { label: 'Leaderboard', icon: Trophy, to: '/leaderboard' },
];

const Sidebar = () => {
  return (
    <motion.aside
      initial={{ x: -16, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="w-64 min-h-[calc(100vh-4rem)] bg-[#FFFFFF] border-r border-[#E5E7EB] p-4 flex flex-col gap-2 shrink-0 select-none"
    >
      {/* Section title */}
      <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider px-3 mb-2 font-mono">
        Platform Navigation
      </p>

      {/* Nav items */}
      <div className="flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 group ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#0057AD]'
                  : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={18}
                  className={`transition-colors shrink-0 ${
                    isActive ? 'text-[#0057AD]' : 'text-[#9CA3AF] group-hover:text-[#111827]'
                  }`}
                />
                <span className="truncate">{item.label}</span>

                {/* Active indicator bar */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="absolute left-0 w-1 h-5 rounded-r-full bg-[#0057AD]"
                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>

      {/* Bottom section */}
      <div className="mt-auto pt-4 border-t border-[#E5E7EB] px-3 flex items-center justify-between">
        <p className="text-xs font-semibold text-[#6B7280] font-mono">CodeDuel Engine</p>
        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]">
          v2.0 LIVE
        </span>
      </div>
    </motion.aside>
  );
};

export default Sidebar;


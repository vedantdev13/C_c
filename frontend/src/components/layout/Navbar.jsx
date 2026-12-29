/**
 * Navbar Component — Clean SaaS Navigation Bar
 * Features pure white surface (#FFFFFF), crisp border (#E5E7EB), Primary Blue logo accent (#0057AD), user pill, and logout confirmation modal.
 */
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Swords, LogOut, User } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
  };

  return (
    <>
      <motion.nav
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="sticky top-0 z-50 bg-[#FFFFFF] border-b border-[#E5E7EB] shadow-saas"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-[#0057AD] flex items-center justify-center shadow-sm group-hover:bg-[#00468C] transition-colors duration-150">
              <Swords size={18} className="text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-[#0057AD]">CodeDuel</span>
          </Link>

          {/* Right side user pill & actions */}
          {user && (
            <div className="flex items-center gap-3">
              {/* User Info Pill */}
              <div className="flex items-center gap-2.5 bg-[#F3F4F6] border border-[#E5E7EB] rounded-full px-3.5 py-1 shadow-2xs">
                <div className="w-6 h-6 rounded-full bg-[#0057AD] flex items-center justify-center text-white text-xs font-bold">
                  {user.username ? user.username.charAt(0).toUpperCase() : <User size={12} />}
                </div>
                <span className="text-xs font-bold text-[#111827]">
                  {user.username || user.email || 'Player'}
                </span>
                <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#0057AD] border border-[#BFDBFE]">
                  {user.rating || 1200} ELO
                </span>
              </div>

              {/* Logout button */}
              <motion.button
                onClick={() => setShowLogoutModal(true)}
                className="p-2 rounded-lg text-[#6B7280] hover:text-[#EF4444] hover:bg-[#FEE2E2] transition-colors duration-150 cursor-pointer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Logout"
              >
                <LogOut size={16} />
              </motion.button>
            </div>
          )}
        </div>
      </motion.nav>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Logout?"
      >
        <div className="space-y-4 font-sans text-xs">
          <p className="text-[#111827] text-sm">
            Are you sure you want to logout from CodeDuel?
          </p>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowLogoutModal(false)}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmLogout}
            >
              Logout
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Navbar;


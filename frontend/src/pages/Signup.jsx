/**
 * Signup Page — Clean SaaS Account Creation
 * Same design system as Login with additional username and confirm password fields.
 * Wired to useAuth().register().
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';
import { Mail, Lock, User, Shield, Swords } from 'lucide-react';
import { pageTransition } from '../animations/animations';

const Signup = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate confirm password
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await register(username, email, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <motion.div
      className="min-h-screen bg-[#F7F9FC] flex items-center justify-center px-4 relative overflow-hidden"
      {...pageTransition}
    >
      {/* Signup Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[18px] p-8 md:p-10 w-full max-w-md relative shadow-saas-lg"
      >
        {/* Logo area */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-[#0057AD] flex items-center justify-center shadow-sm mb-3">
            <Swords size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-[#111827] tracking-tight">Join CodeDuel</h1>
          <p className="text-[#6B7280] text-xs font-medium mt-1">Create your contender profile</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            type="text"
            placeholder="Username"
            icon={User}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            id="signup-username"
            required
          />

          <Input
            type="email"
            placeholder="Email address"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            id="signup-email"
            required
          />

          <Input
            type="password"
            placeholder="Password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            id="signup-password"
            required
          />

          <Input
            type="password"
            placeholder="Confirm Password"
            icon={Shield}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            id="signup-confirm-password"
            required
          />

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[#EF4444] text-xs font-semibold text-center bg-[#FEE2E2] rounded-xl px-3 py-2.5 border border-[#FECACA]"
            >
              {error}
            </motion.div>
          )}

          {/* Submit button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            disabled={loading}
          >
            {loading ? (
              <Loader size={20} text="" />
            ) : (
              <>
                <Shield size={16} />
                Create Account
              </>
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-[#E5E7EB]" />
          <span className="text-xs text-[#9CA3AF] uppercase font-mono tracking-wider">Already registered?</span>
          <div className="flex-1 h-px bg-[#E5E7EB]" />
        </div>

        {/* Link to login */}
        <Link
          to="/"
          className="block text-center text-xs font-semibold text-[#0057AD] hover:text-[#00468C] transition-colors duration-150"
        >
          ← Sign in instead
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default Signup;


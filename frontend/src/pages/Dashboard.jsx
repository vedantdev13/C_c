/**
 * Dashboard Page — Cyber Luxury Dark Edition Redesign
 * Features modern dark hero welcome section, ELO statistics grid, Quick Match & Private Challenge triggers,
 * and database-driven recent match cards.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import {
  Trophy, Target, TrendingUp, Swords,
  Clock, ChevronRight, Flame, Star, RefreshCw,
  UserPlus, Copy, Check, X, KeyRound, AlertCircle, Shield, Award, Zap, Play
} from 'lucide-react';
import { pageTransition, staggerContainer, staggerItem } from '../animations/animations';

const formatRelativeTime = (dateString) => {
  if (!dateString) return 'recently';
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 30) return `${diffInDays} days ago`;
  return date.toLocaleDateString();
};

const Dashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [finding, setFinding] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [activeMatchData, setActiveMatchData] = useState(null);

  // Stats State
  const [statsData, setStatsData] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(null);

  // Recent Matches State
  const [recentMatches, setRecentMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [matchesError, setMatchesError] = useState(null);

  // Private Challenge State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createdCode, setCreatedCode] = useState('');
  const [creatingChallenge, setCreatingChallenge] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [copied, setCopied] = useState(false);

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joiningChallenge, setJoiningChallenge] = useState(false);
  const [joinError, setJoinError] = useState(null);

  const fetchActiveMatchStatus = async () => {
    if (!user?.token) return;
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      const { data } = await axios.get('http://localhost:5000/api/match/active', config);
      if (data?.active) {
        setActiveMatchData(data);
      } else {
        setActiveMatchData(null);
      }
    } catch (err) {
      console.error('Error checking active match status:', err);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (!user?.token) {
        if (isMounted) {
          setLoadingStats(false);
          setLoadingMatches(false);
        }
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      try {
        const { data: activeRes } = await axios.get('http://localhost:5000/api/match/active', config);
        if (isMounted) {
          if (activeRes?.active) {
            setActiveMatchData(activeRes);
          } else {
            setActiveMatchData(null);
          }
        }
      } catch (err) {
        console.error('Error checking active match status:', err);
      }

      try {
        if (isMounted) setLoadingStats(true);
        const { data: stats } = await axios.get('http://localhost:5000/api/dashboard/stats', config);
        if (isMounted) setStatsData(stats);
      } catch (err) {
        if (isMounted) setStatsError(err.response?.data?.message || 'Failed to fetch dashboard stats');
      } finally {
        if (isMounted) setLoadingStats(false);
      }

      try {
        if (isMounted) setLoadingMatches(true);
        const { data: history } = await axios.get('http://localhost:5000/api/matches/history?limit=4', config);
        if (isMounted) setRecentMatches(history.matches || []);
      } catch (err) {
        if (isMounted) setMatchesError(err.response?.data?.message || 'Failed to fetch match history');
      } finally {
        if (isMounted) setLoadingMatches(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [user?.token]);

  // Socket matchmaking listeners
  useEffect(() => {
    if (!socket) return;

    const onQueueJoined = () => {
      setFinding(true);
      setSearchError(null);
    };

    const onQueueLeft = () => {
      setFinding(false);
    };

    const onSearchError = (err) => {
      setFinding(false);
      setSearchError(err?.message || 'Matchmaking error');
      fetchActiveMatchStatus();
    };

    const onMatchFound = (data) => {
      setFinding(false);
      setShowCreateModal(false);
      setShowJoinModal(false);
      if (data?.roomId) {
        navigate(`/match/${data.roomId}`);
      }
    };

    socket.on('queue_joined', onQueueJoined);
    socket.on('queue_left', onQueueLeft);
    socket.on('search_error', onSearchError);
    socket.on('match_found', onMatchFound);

    return () => {
      socket.off('queue_joined', onQueueJoined);
      socket.off('queue_left', onQueueLeft);
      socket.off('search_error', onSearchError);
      socket.off('match_found', onMatchFound);
    };
  }, [socket, navigate]);

  const handleToggleMatchmaking = () => {
    if (!socket) {
      setSearchError('Socket connection unavailable.');
      return;
    }

    setSearchError(null);

    if (finding) {
      socket.emit('leave_queue');
    } else {
      socket.emit('join_queue', { difficulty: 'Easy' });
    }
  };

  // Create Private Challenge Handler
  const handleCreateChallenge = async () => {
    if (!user?.token) return;
    try {
      setCreatingChallenge(true);
      setCreateError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.post('http://localhost:5000/api/challenge/create', { difficulty: 'Easy' }, config);
      setCreatedCode(data.inviteCode);
      setShowCreateModal(true);

      if (socket) {
        socket.emit('listen_challenge', { inviteCode: data.inviteCode });
      }
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create challenge.');
    } finally {
      setCreatingChallenge(false);
    }
  };

  // Copy Code Handler
  const handleCopyCode = () => {
    if (!createdCode) return;
    navigator.clipboard.writeText(createdCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Join Private Challenge Handler
  const handleJoinChallengeSubmit = async (e) => {
    e.preventDefault();
    if (!joinCodeInput.trim() || !user?.token) return;

    try {
      setJoiningChallenge(true);
      setJoinError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.post(
        'http://localhost:5000/api/challenge/join',
        { inviteCode: joinCodeInput.trim() },
        config
      );

      if (data?.roomId) {
        setShowJoinModal(false);
        navigate(`/match/${data.roomId}`);
      }
    } catch (err) {
      setJoinError(err.response?.data?.message || 'Failed to join challenge.');
    } finally {
      setJoiningChallenge(false);
    }
  };

  const stats = [
    { label: 'Rating', value: loadingStats ? '...' : (statsData ? `${statsData.rating} ELO` : '1200 ELO'), icon: Star, color: 'text-[#0057AD] bg-[#EFF6FF] border border-[#BFDBFE]' },
    { label: 'Total Matches', value: loadingStats ? '...' : (statsData ? statsData.totalMatches : 0), icon: Target, color: 'text-[#2F80ED] bg-[#F0F9FF] border border-[#BAE6FD]' },
    { label: 'Win Rate', value: loadingStats ? '...' : (statsData ? `${statsData.winRate}%` : '0%'), icon: TrendingUp, color: 'text-[#22C55E] bg-[#DCFCE7] border border-[#BBF7D0]' },
    { label: 'Current Streak', value: loadingStats ? '...' : (statsData ? `${statsData.currentStreak} 🔥` : '0 🔥'), icon: Flame, color: 'text-[#F59E0B] bg-[#FEF3C7] border border-[#FDE68A]' },
  ];

  return (
    <motion.div className="min-h-screen bg-[#F7F9FC]" {...pageTransition}>
      {/* Top Navbar */}
      <Navbar />

      <div className="flex">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">

          {/* Hero Welcome Card */}
          <Card hover={false} className="p-6 md:p-8 border-[#E5E7EB] bg-[#FFFFFF] relative overflow-hidden shadow-saas">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-black text-[#111827] tracking-tight">
                    Welcome back, <span className="text-[#0057AD]">{user?.username || 'Duelist'}</span>
                  </h1>
                  <Badge variant="primary" icon={Award}>
                    Rank #{statsData?.rank || '—'}
                  </Badge>
                </div>
                <p className="text-sm text-[#6B7280]">
                  Ready to test your coding skills against live competitors in real-time?
                </p>
              </div>

              {/* Action Buttons in Hero */}
              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  variant={finding ? 'secondary' : 'primary'}
                  size="md"
                  onClick={handleToggleMatchmaking}
                >
                  {finding ? (
                    <span className="flex items-center gap-2 text-[#EF4444]">
                      <Clock size={16} className="animate-spin" /> Cancel Search
                    </span>
                  ) : (
                    <>
                      <Swords size={16} /> Find Match
                    </>
                  )}
                </Button>

                <Button
                  variant="secondary"
                  size="md"
                  onClick={handleCreateChallenge}
                  disabled={creatingChallenge}
                >
                  {creatingChallenge ? <RefreshCw className="animate-spin" size={16} /> : <UserPlus size={16} />}
                  Create Challenge
                </Button>

                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setJoinError(null);
                    setJoinCodeInput('');
                    setShowJoinModal(true);
                  }}
                >
                  <KeyRound size={16} /> Join Challenge
                </Button>
              </div>
            </div>
          </Card>

          {/* Active Match Banner (Resume Match Flow) */}
          {activeMatchData && (
            <Card hover={false} className="p-5 border-[#BFDBFE] bg-[#EFF6FF] relative overflow-hidden shadow-saas">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0057AD] text-white flex items-center justify-center shrink-0">
                    <Swords size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#111827] tracking-tight">Active Duel in Progress</h3>
                      <Badge variant="primary">LIVE</Badge>
                    </div>
                    <p className="text-xs text-[#6B7280] mt-0.5 font-mono">
                      VS <span className="text-[#111827] font-bold">{activeMatchData.opponent?.username || 'Opponent'}</span> ({activeMatchData.opponent?.rating || 1200} ELO) • {activeMatchData.difficulty} • {activeMatchData.problemTitle}
                    </p>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate(`/match/${activeMatchData.matchId}`)}
                >
                  <Play size={16} className="fill-current" /> Resume Match
                </Button>
              </div>
            </Card>
          )}

          {/* Errors Banner */}
          {statsError && (
            <div className="p-4 bg-[#FEE2E2] border border-[#FECACA] rounded-xl text-[#B91C1C] text-xs font-medium">
              {statsError}
            </div>
          )}
          {searchError && !activeMatchData && (
            <div className="p-4 bg-[#FEE2E2] border border-[#FECACA] rounded-xl text-[#B91C1C] text-xs font-medium">
              {searchError}
            </div>
          )}

          {/* Statistics Grid */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={staggerItem}>
                <Card className="flex items-center gap-4 p-5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                    <stat.icon size={20} />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-[#111827] tracking-tight">{stat.value}</p>
                    <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider font-mono">{stat.label}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* Recent Matches Section */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy size={18} className="text-[#0057AD]" />
                <h2 className="text-base font-bold text-[#111827] tracking-tight">Recent Matches</h2>
              </div>
              <button
                onClick={() => navigate('/history')}
                className="text-xs font-semibold text-[#0057AD] hover:text-[#00468C] transition-colors flex items-center gap-1 cursor-pointer font-mono"
              >
                View all history <ChevronRight size={14} />
              </button>
            </div>

            {loadingMatches ? (
              <Card hover={false} className="p-8 text-center border-[#E5E7EB]">
                <RefreshCw className="animate-spin text-[#0057AD] mx-auto mb-2" size={22} />
                <p className="text-xs text-[#6B7280]">Loading recent match history...</p>
              </Card>
            ) : matchesError ? (
              <Card hover={false} className="p-6 text-center border-[#FECACA] bg-[#FEF2F2]">
                <p className="text-xs text-[#B91C1C] mb-1 font-semibold">Failed to load recent matches</p>
                <p className="text-xs text-[#6B7280]">{matchesError}</p>
              </Card>
            ) : recentMatches.length === 0 ? (
              <Card hover={false} className="p-8 text-center border-[#E5E7EB]">
                <Trophy size={28} className="text-[#9CA3AF] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#111827] mb-1">No Completed Matches Yet</p>
                <p className="text-xs text-[#6B7280]">Jump into a duel above to start building your competitive record!</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentMatches.map((match, index) => (
                  <motion.div
                    key={match.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + index * 0.05, duration: 0.2 }}
                  >
                    <Card className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3.5">
                        <Badge
                          variant={match.result === 'WIN' ? 'success' : match.result === 'LOSS' ? 'danger' : 'neutral'}
                        >
                          {match.result}
                        </Badge>

                        <div>
                          <p className="text-sm font-bold text-[#111827]">vs {match.opponent}</p>
                          <p className="text-xs text-[#6B7280]">
                            {match.problemTitle} · {formatRelativeTime(match.finishedAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-sm font-mono font-bold ${
                          match.ratingChange.startsWith('+')
                            ? 'text-[#15803D]'
                            : match.ratingChange.startsWith('-')
                            ? 'text-[#B91C1C]'
                            : 'text-[#6B7280]'
                        }`}
                      >
                        {match.ratingChange}
                      </span>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </main>
      </div>

      {/* CREATE CHALLENGE MODAL */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Friend Challenge Created"
      >
        <div className="space-y-4 text-center">
          <p className="text-xs text-[#6B7280]">
            Share this invite code with a friend to start a private coding duel:
          </p>

          <div className="flex items-center justify-center gap-2 p-3 bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl font-mono text-xl font-black text-[#0057AD] tracking-wider">
            <span>{createdCode}</span>
            <button
              onClick={handleCopyCode}
              className="p-1.5 rounded-lg hover:bg-[#E2E8F0] transition-colors text-[#6B7280] cursor-pointer"
              title="Copy Code"
            >
              {copied ? <Check size={18} className="text-[#15803D]" /> : <Copy size={18} />}
            </button>
          </div>

          <p className="text-[11px] text-[#9CA3AF]">
            Waiting for opponent to join room...
          </p>
        </div>
      </Modal>

      {/* JOIN CHALLENGE MODAL */}
      <Modal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        title="Join Private Challenge"
      >
        <form onSubmit={handleJoinChallengeSubmit} className="space-y-4">
          <p className="text-xs text-[#6B7280]">
            Enter the unique invite code provided by your friend:
          </p>

          <Input
            placeholder="e.g. A7KD-92QP"
            value={joinCodeInput}
            onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
            icon={KeyRound}
          />

          {joinError && (
            <p className="text-xs font-semibold text-[#EF4444]">{joinError}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="md" onClick={() => setShowJoinModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit" disabled={joiningChallenge || !joinCodeInput.trim()}>
              {joiningChallenge ? <RefreshCw className="animate-spin" size={16} /> : 'Join Duel'}
            </Button>
          </div>
        </form>
      </Modal>

    </motion.div>
  );
};

export default Dashboard;


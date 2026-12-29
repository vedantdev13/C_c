/**
 * Profile Page — Cyber Luxury User Profile & Analytics
 * Features identity header card, ELO rating & streak grid, language/difficulty analytics,
 * Skeleton loading state, and recent match cards.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { useAuth } from '../contexts/AuthContext';
import {
  User, Star, Trophy, Target, Flame, Calendar,
  Code2, Clock, CheckCircle2, AlertTriangle, Shield,
  ChevronRight, RefreshCw, AlertCircle, Zap, Award
} from 'lucide-react';
import { pageTransition, staggerContainer, staggerItem } from '../animations/animations';

const formatDuration = (seconds) => {
  if (!seconds || seconds <= 0) return 'N/A';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
};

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

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    if (!user?.token) return;
    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.get('http://localhost:5000/api/profile', config);
      setProfileData(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load user profile');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user?.token]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
        <Navbar />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
            <Skeleton className="h-36 w-full" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
        <Navbar />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 p-8 flex items-center justify-center">
            <Card hover={false} className="max-w-md text-center p-8 border-[#FECACA] bg-[#FEF2F2]">
              <AlertCircle className="w-12 h-12 text-[#B91C1C] mx-auto mb-4" />
              <h2 className="text-xl font-bold text-[#111827] mb-2">Error Loading Profile</h2>
              <p className="text-xs text-[#6B7280] mb-6">{error}</p>
              <Button variant="primary" onClick={fetchProfile}>
                <RefreshCw size={16} /> Retry
              </Button>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  const u = profileData?.user || {};
  const analytics = profileData?.analytics || {};
  const recentMatches = profileData?.recentMatches || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">
          <motion.div className="space-y-8" {...pageTransition}>
            {/* User Identity Banner */}
            <Card hover={false} className="p-6 md:p-8 border-[#E5E7EB] bg-[#FFFFFF] shadow-saas">
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-[#0057AD] flex items-center justify-center text-white font-black text-xl shadow-xs">
                    {u.username ? u.username.charAt(0).toUpperCase() : <User size={24} />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h1 className="text-2xl font-black text-[#111827]">{u.username}</h1>
                      <Badge variant="primary">Rank #{u.globalRank}</Badge>
                    </div>
                    <p className="text-xs font-semibold text-[#6B7280] flex items-center gap-1.5 font-mono">
                      <Calendar size={14} className="text-[#9CA3AF]" />
                      Joined {new Date(u.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 font-mono border-l border-[#E5E7EB] pl-6">
                  <div>
                    <span className="text-[#9CA3AF] block text-[10px] uppercase font-sans">Rating</span>
                    <span className="text-[#0057AD] text-xl font-black">{u.rating} ELO</span>
                  </div>
                  <div>
                    <span className="text-[#9CA3AF] block text-[10px] uppercase font-sans">Win Rate</span>
                    <span className="text-[#15803D] text-xl font-black">{u.winRate}%</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Core Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <Card className="p-4 text-center">
                <Star className="text-[#0057AD] mx-auto mb-1" size={20} />
                <p className="text-lg font-black text-[#111827] font-mono">{u.rating}</p>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider font-mono">Rating</p>
              </Card>

              <Card className="p-4 text-center">
                <Target className="text-[#0284C7] mx-auto mb-1" size={20} />
                <p className="text-lg font-black text-[#111827] font-mono">{u.totalMatches}</p>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider font-mono">Total Duels</p>
              </Card>

              <Card className="p-4 text-center">
                <Trophy className="text-[#15803D] mx-auto mb-1" size={20} />
                <p className="text-lg font-black text-[#15803D] font-mono">{u.wins}</p>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider font-mono">Wins</p>
              </Card>

              <Card className="p-4 text-center">
                <Shield className="text-[#B91C1C] mx-auto mb-1" size={20} />
                <p className="text-lg font-black text-[#B91C1C] font-mono">{u.losses}</p>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider font-mono">Losses</p>
              </Card>

              <Card className="p-4 text-center">
                <Flame className="text-[#F59E0B] mx-auto mb-1" size={20} />
                <p className="text-lg font-black text-[#111827] font-mono">{u.currentStreak} 🔥</p>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider font-mono">Current Streak</p>
              </Card>

              <Card className="p-4 text-center">
                <Zap className="text-[#0057AD] mx-auto mb-1" size={20} />
                <p className="text-lg font-black text-[#0057AD] font-mono">{u.highestStreak} 🔥</p>
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider font-mono">Best Streak</p>
              </Card>
            </div>

            {/* Competitive Analytics */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Code2 size={18} className="text-[#0057AD]" />
                <h2 className="text-base font-bold text-[#111827] tracking-tight">Competitive Analytics</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#0057AD]">
                      <Code2 size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Favorite Language</p>
                      <p className="text-base font-bold text-[#111827] font-mono uppercase">
                        {analytics.favoriteLanguage || 'JavaScript'}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-center justify-center text-[#0284C7]">
                      <Target size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Most Played Difficulty</p>
                      <p className="text-base font-bold text-[#111827] font-mono">
                        {analytics.mostPlayedDifficulty || 'Easy'}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] flex items-center justify-center text-[#15803D]">
                      <Clock size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Avg Match Duration</p>
                      <p className="text-base font-bold text-[#111827] font-mono">
                        {formatDuration(analytics.averageMatchDuration)}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] flex items-center justify-center text-[#15803D]">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Problems Solved</p>
                      <p className="text-base font-bold text-[#15803D] font-mono">
                        {analytics.problemsSolved || 0}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FEE2E2] border border-[#FECACA] flex items-center justify-center text-[#B91C1C]">
                      <AlertTriangle size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Matches Abandoned</p>
                      <p className="text-base font-bold text-[#B91C1C] font-mono">
                        {analytics.matchesAbandoned || 0}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280]">
                      <Shield size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#6B7280]">Draws</p>
                      <p className="text-base font-bold text-[#111827] font-mono">
                        {analytics.draws || 0}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            {/* Recent Match Activity */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy size={18} className="text-[#0057AD]" />
                  <h2 className="text-base font-bold text-[#111827] tracking-tight">Recent Activity</h2>
                </div>
                <button
                  onClick={() => navigate('/history')}
                  className="text-xs font-semibold text-[#0057AD] hover:text-[#00468C] transition-colors flex items-center gap-1 cursor-pointer font-mono"
                >
                  View all history <ChevronRight size={14} />
                </button>
              </div>

              {recentMatches.length === 0 ? (
                <Card hover={false} className="p-8 text-center border-[#E5E7EB]">
                  <Trophy size={28} className="text-[#9CA3AF] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#111827] mb-1">No Recent Matches</p>
                  <p className="text-xs text-[#6B7280]">Play a duel to populate your competitive activity history!</p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recentMatches.map((m) => (
                    <Card key={m.id} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3.5">
                        <Badge variant={m.result === 'WIN' ? 'success' : m.result === 'LOSS' ? 'danger' : 'neutral'}>
                          {m.result}
                        </Badge>

                        <div>
                          <p className="text-sm font-bold text-[#111827]">vs {m.opponent}</p>
                          <p className="text-xs text-[#6B7280]">
                            {m.problemTitle} · {formatRelativeTime(m.finishedAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-sm font-mono font-bold ${m.ratingChange.startsWith('+')
                          ? 'text-[#15803D]'
                          : m.ratingChange.startsWith('-')
                            ? 'text-[#B91C1C]'
                            : 'text-[#6B7280]'
                          }`}
                      >
                        {m.ratingChange}
                      </span>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Profile;

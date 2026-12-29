/**
 * Leaderboard Page — Cyber Luxury Global Competitive Ranking
 * Features Top 3 Gold/Silver/Bronze podium hero cards, dark hover-elevated ranking table,
 * current user highlight banner, and server-side pagination controls.
 */
import { useState, useEffect } from 'react';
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
  Trophy, Flame, Medal, ChevronLeft, ChevronRight,
  TrendingUp, UserCheck, AlertCircle, RefreshCw, Crown, Award, Star
} from 'lucide-react';
import { pageTransition, staggerContainer, staggerItem } from '../animations/animations';

const Leaderboard = () => {
  const { user } = useAuth();

  const [leaderboardData, setLeaderboardData] = useState([]);
  const [pagination, setPagination] = useState({ totalUsers: 0, totalPages: 1, currentPage: 1, limit: 20 });
  const [currentUserRank, setCurrentUserRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  const fetchLeaderboard = async (pageNum = 1) => {
    if (!user?.token) return;
    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.get(`http://localhost:5000/api/leaderboard?page=${pageNum}&limit=20`, config);

      setLeaderboardData(data.leaderboard || []);
      setPagination(data.pagination || { totalUsers: 0, totalPages: 1, currentPage: pageNum, limit: 20 });
      setCurrentUserRank(data.currentUser || null);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch leaderboard data.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard(page);
  }, [page, user?.token]);

  const top3 = leaderboardData.slice(0, 3);
  const remainingLeaderboard = leaderboardData.slice(page === 1 ? 3 : 0);

  const renderRankBadge = (rank) => {
    if (rank === 1) return <span className="text-lg">🥇</span>;
    if (rank === 2) return <span className="text-lg">🥈</span>;
    if (rank === 3) return <span className="text-lg">🥉</span>;
    return <span className="font-mono text-xs font-semibold text-[#6B7280]">#{rank}</span>;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">
          <motion.div className="space-y-8" {...pageTransition}>
            {/* Header Title */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <Trophy className="text-[#0057AD]" size={26} />
                  <h1 className="text-2xl font-black text-[#111827] tracking-tight">Global Leaderboard</h1>
                </div>
                <p className="text-xs text-[#6B7280]">
                  Real-time competitive ELO rankings directly from MongoDB.
                </p>
              </div>

              {pagination.totalUsers > 0 && (
                <Badge variant="neutral" icon={Award}>
                  Total Contenders: {pagination.totalUsers}
                </Badge>
              )}
            </div>

            {/* Current User Position Banner */}
            {currentUserRank && (
              <Card hover={false} className="p-5 border-[#BFDBFE] bg-[#EFF6FF] shadow-saas">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0057AD] text-white flex items-center justify-center">
                      <UserCheck size={20} />
                    </div>
                    <div>
                      <p className="text-xs text-[#6B7280] font-semibold uppercase tracking-wider font-mono">Your Global Rank</p>
                      <p className="text-base font-black text-[#111827] flex items-center gap-2">
                        {currentUserRank.username}
                        <Badge variant="primary">#{currentUserRank.globalRank}</Badge>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 font-mono text-xs">
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-sans">Rating</span>
                      <span className="text-[#0057AD] text-base font-black">{currentUserRank.rating} ELO</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-sans">Wins</span>
                      <span className="text-[#15803D] text-base font-black">{currentUserRank.wins}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-sans">Win Rate</span>
                      <span className="text-[#111827] text-base font-black">{currentUserRank.winRate}%</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-sans">Streak</span>
                      <span className="text-[#F59E0B] text-base font-black flex items-center gap-1">
                        <Flame size={14} /> {currentUserRank.currentStreak}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Top 3 Podium Cards (Only on Page 1) */}
            {page === 1 && top3.length > 0 && !loading && !error && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                {/* Silver (#2) */}
                {top3[1] && (
                  <Card hover={false} className="p-6 text-center border-[#CBD5E1] bg-[#F8FAFC] relative overflow-hidden order-2 md:order-1 shadow-saas">
                    <div className="w-11 h-11 rounded-xl mx-auto mb-2.5 bg-[#FFFFFF] border border-[#CBD5E1] flex items-center justify-center text-xl shadow-xs">
                      🥈
                    </div>
                    <Badge variant="neutral" className="mb-2">Rank #2</Badge>
                    <h3 className="text-base font-black text-[#111827]">{top3[1].username}</h3>
                    <p className="text-xl font-mono font-black text-[#64748B] my-1.5">{top3[1].rating} ELO</p>
                    <div className="flex justify-center gap-4 text-xs font-mono text-[#6B7280]">
                      <span>{top3[1].wins}W / {top3[1].losses}L</span>
                      <span>{top3[1].winRate}% WR</span>
                    </div>
                  </Card>
                )}

                {/* Gold (#1) Accent Yellow Highlight */}
                {top3[0] && (
                  <Card hover={false} className="p-7 text-center border-[#F4C542] bg-[#FEF9C3] relative overflow-hidden shadow-saas-md order-1 md:order-2 transform md:-translate-y-2">
                    <div className="w-13 h-13 rounded-xl mx-auto mb-2.5 bg-[#F4C542] border border-[#E5B632] flex items-center justify-center text-2xl shadow-sm text-white">
                      👑
                    </div>
                    <Badge variant="yellow" className="mb-2">🏆 Champion #1</Badge>
                    <h3 className="text-lg font-black text-[#111827]">{top3[0].username}</h3>
                    <p className="text-2xl font-mono font-black text-[#854D0E] my-1.5">{top3[0].rating} ELO</p>
                    <div className="flex justify-center gap-4 text-xs font-mono text-[#713F12]">
                      <span>{top3[0].wins} Wins</span>
                      <span>{top3[0].winRate}% Win Rate</span>
                    </div>
                  </Card>
                )}

                {/* Bronze (#3) */}
                {top3[2] && (
                  <Card hover={false} className="p-6 text-center border-[#FDBA74] bg-[#FFF7ED] relative overflow-hidden order-3 shadow-saas">
                    <div className="w-11 h-11 rounded-xl mx-auto mb-2.5 bg-[#FFFFFF] border border-[#FDBA74] flex items-center justify-center text-xl shadow-xs">
                      🥉
                    </div>
                    <Badge variant="neutral" className="mb-2">Rank #3</Badge>
                    <h3 className="text-base font-black text-[#111827]">{top3[2].username}</h3>
                    <p className="text-xl font-mono font-black text-[#D97706] my-1.5">{top3[2].rating} ELO</p>
                    <div className="flex justify-center gap-4 text-xs font-mono text-[#6B7280]">
                      <span>{top3[2].wins}W / {top3[2].losses}L</span>
                      <span>{top3[2].winRate}% WR</span>
                    </div>
                  </Card>
                )}
              </div>
            )}

            {/* Main Leaderboard Table */}
            {loading ? (
              <div className="space-y-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : error ? (
              <Card hover={false} className="p-8 text-center border-[#FECACA] bg-[#FEF2F2]">
                <AlertCircle size={32} className="text-[#B91C1C] mx-auto mb-2" />
                <h3 className="text-base font-bold text-[#111827] mb-1">Failed to Load Leaderboard</h3>
                <p className="text-xs text-[#6B7280] mb-4">{error}</p>
                <Button variant="primary" size="sm" onClick={() => fetchLeaderboard(page)}>
                  <RefreshCw size={14} /> Retry
                </Button>
              </Card>
            ) : leaderboardData.length === 0 ? (
              <Card hover={false} className="p-12 text-center border-[#E5E7EB]">
                <Trophy size={36} className="text-[#9CA3AF] mx-auto mb-2" />
                <h3 className="text-base font-bold text-[#111827] mb-1">No Competitors Found</h3>
                <p className="text-xs text-[#6B7280]">Be the first to compete and claim top rank on the platform!</p>
              </Card>
            ) : (
              <Card hover={false} className="p-0 overflow-hidden border-[#E5E7EB] bg-[#FFFFFF] shadow-saas">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#6B7280] uppercase tracking-wider border-b border-[#E5E7EB] font-mono">
                      <tr>
                        <th className="px-6 py-3.5">Rank</th>
                        <th className="px-6 py-3.5">Player</th>
                        <th className="px-6 py-3.5">Rating</th>
                        <th className="px-6 py-3.5">W / L</th>
                        <th className="px-6 py-3.5">Win Rate</th>
                        <th className="px-6 py-3.5">Streak</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {(page === 1 ? remainingLeaderboard : leaderboardData).map((player) => {
                        const isCurrentUser = user?.username === player.username;
                        return (
                          <tr
                            key={player.rank}
                            className={`transition-colors hover:bg-[#F8FAFC] ${isCurrentUser ? 'bg-[#EFF6FF] border-l-4 border-l-[#0057AD]' : ''
                              }`}
                          >
                            <td className="px-6 py-3.5 whitespace-nowrap">
                              {renderRankBadge(player.rank)}
                            </td>

                            <td className="px-6 py-3.5 whitespace-nowrap font-bold text-[#111827]">
                              <div className="flex items-center gap-2">
                                <span className={isCurrentUser ? 'text-[#0057AD]' : ''}>
                                  {player.username}
                                </span>
                                {isCurrentUser && (
                                  <Badge variant="primary">You</Badge>
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-3.5 whitespace-nowrap font-mono font-black text-[#0057AD]">
                              {player.rating} ELO
                            </td>

                            <td className="px-6 py-3.5 whitespace-nowrap font-mono text-xs">
                              <span className="text-[#15803D] font-bold">{player.wins}W</span>
                              <span className="text-[#9CA3AF] mx-1">/</span>
                              <span className="text-[#B91C1C] font-bold">{player.losses}L</span>
                            </td>

                            <td className="px-6 py-3.5 whitespace-nowrap font-mono font-semibold text-[#111827]">
                              {player.winRate}%
                            </td>

                            <td className="px-6 py-3.5 whitespace-nowrap font-mono">
                              <div className="flex items-center gap-1.5">
                                <Flame
                                  size={14}
                                  className={player.currentStreak > 0 ? 'text-[#F59E0B]' : 'text-[#9CA3AF]'}
                                />
                                <span className={player.currentStreak > 0 ? 'text-[#111827] font-bold' : 'text-[#9CA3AF]'}>
                                  {player.currentStreak}
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                {pagination.totalPages > 1 && (
                  <div className="bg-[#FFFFFF] px-6 py-3.5 flex items-center justify-between border-t border-[#E5E7EB]">
                    <p className="text-xs text-[#6B7280] font-mono">
                      Page <span className="text-[#111827] font-bold">{pagination.currentPage}</span> of{' '}
                      <span className="text-[#111827] font-bold">{pagination.totalPages}</span>
                    </p>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1 || loading}
                      >
                        <ChevronLeft size={14} /> Prev
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                        disabled={page === pagination.totalPages || loading}
                      >
                        Next <ChevronRight size={14} />
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Leaderboard;

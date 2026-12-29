/**
 * MatchHistory Page — Cyber Luxury Timeline Match History
 * Displays full paginated list of competitive duels with difficulty badges, language indicators,
 * ELO rating changes, and dark hover elevation effects.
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
  History, Clock, ChevronLeft, ChevronRight,
  AlertCircle, RefreshCw, Trophy, Code2, Swords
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

const MatchHistory = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [pagination, setPagination] = useState({ totalMatches: 0, totalPages: 1, currentPage: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  const fetchHistory = async (pageNum = 1) => {
    if (!user?.token) return;
    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.get(`http://localhost:5000/api/matches/history?page=${pageNum}&limit=10`, config);

      setMatches(data.matches || []);
      setPagination(data.pagination || { totalMatches: 0, totalPages: 1, currentPage: pageNum, limit: 10 });
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch match history.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(page);
  }, [page, user?.token]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">
          <motion.div className="space-y-8" {...pageTransition}>
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <History className="text-[#0057AD]" size={26} />
                  <h1 className="text-2xl font-black text-[#111827] tracking-tight">Match History</h1>
                </div>
                <p className="text-xs text-[#6B7280]">
                  Your full database-backed competitive duel history.
                </p>
              </div>

              {pagination.totalMatches > 0 && (
                <Badge variant="neutral">
                  Total Duels: {pagination.totalMatches}
                </Badge>
              )}
            </div>

            {/* Main Content Area */}
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : error ? (
              <Card hover={false} className="p-8 text-center border-[#FECACA] bg-[#FEF2F2]">
                <AlertCircle size={32} className="text-[#B91C1C] mx-auto mb-2" />
                <h3 className="text-base font-bold text-[#111827] mb-1">Failed to Load Match History</h3>
                <p className="text-xs text-[#6B7280] mb-4">{error}</p>
                <Button variant="primary" size="sm" onClick={() => fetchHistory(page)}>
                  <RefreshCw size={14} /> Retry
                </Button>
              </Card>
            ) : matches.length === 0 ? (
              <Card hover={false} className="p-12 text-center border-[#E5E7EB]">
                <Trophy size={36} className="text-[#9CA3AF] mx-auto mb-2" />
                <h3 className="text-base font-bold text-[#111827] mb-1">No Match Records Found</h3>
                <p className="text-xs text-[#6B7280]">Play your first competitive duel from the Dashboard!</p>
              </Card>
            ) : (
              <Card hover={false} className="p-0 overflow-hidden border-[#E5E7EB] bg-[#FFFFFF] shadow-saas">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#6B7280] uppercase tracking-wider border-b border-[#E5E7EB] font-mono">
                      <tr>
                        <th className="px-6 py-3.5">Result</th>
                        <th className="px-6 py-3.5">Opponent</th>
                        <th className="px-6 py-3.5">Problem</th>
                        <th className="px-6 py-3.5">Difficulty</th>
                        <th className="px-6 py-3.5">Language</th>
                        <th className="px-6 py-3.5">Rating Delta</th>
                        <th className="px-6 py-3.5">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {matches.map((m) => (
                        <tr key={m.id} className="transition-colors hover:bg-[#F8FAFC]">
                          <td className="px-6 py-3.5 whitespace-nowrap">
                            <Badge variant={m.result === 'WIN' ? 'success' : m.result === 'LOSS' ? 'danger' : 'neutral'}>
                              {m.result}
                            </Badge>
                          </td>

                          <td className="px-6 py-3.5 whitespace-nowrap font-bold text-[#111827]">
                            vs {m.opponent}
                          </td>

                          <td className="px-6 py-3.5 whitespace-nowrap text-[#4B5563] font-medium">
                            {m.problemTitle}
                          </td>

                          <td className="px-6 py-3.5 whitespace-nowrap">
                            <Badge
                              variant={
                                m.difficulty === 'Easy'
                                  ? 'success'
                                  : m.difficulty === 'Medium'
                                    ? 'warning'
                                    : 'danger'
                              }
                            >
                              {m.difficulty || 'Easy'}
                            </Badge>
                          </td>

                          <td className="px-6 py-3.5 whitespace-nowrap font-mono text-xs text-[#0057AD] font-bold uppercase">
                            {m.submissionLanguage || 'JavaScript'}
                          </td>

                          <td className="px-6 py-3.5 whitespace-nowrap font-mono font-black">
                            <span
                              className={
                                m.ratingChange.startsWith('+')
                                  ? 'text-[#15803D]'
                                  : m.ratingChange.startsWith('-')
                                    ? 'text-[#B91C1C]'
                                    : 'text-[#6B7280]'
                              }
                            >
                              {m.ratingChange} ELO
                            </span>
                          </td>

                          <td className="px-6 py-3.5 whitespace-nowrap text-xs text-[#6B7280] font-mono">
                            {formatRelativeTime(m.finishedAt)}
                          </td>
                        </tr>
                      ))}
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

export default MatchHistory;


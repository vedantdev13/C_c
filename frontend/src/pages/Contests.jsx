/**
 * Contests Page — Cyber Luxury Contests Platform
 * Displays upcoming, running, and past contests with difficulty badges, countdown chips, and registration status.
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
  Trophy, Calendar, Clock, Users, CheckCircle,
  AlertCircle, RefreshCw, PlayCircle
} from 'lucide-react';
import { pageTransition, staggerContainer, staggerItem } from '../animations/animations';

const Contests = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchContests = async () => {
    if (!user?.token) return;
    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.get('http://localhost:5000/api/contests', config);
      setContests(data.contests || []);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load contests.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContests();
  }, [user?.token]);

  const handleRegister = async (contestId, isRegistered) => {
    if (!user?.token) return;
    try {
      setActionLoading(contestId);
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const endpoint = isRegistered ? '/api/contests/unregister' : '/api/contests/register';
      await axios.post(`http://localhost:5000${endpoint}`, { contestId }, config);

      await fetchContests();
      setActionLoading(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B]">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">
          <motion.div className="space-y-8" {...pageTransition}>
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                  <Trophy className="text-[#7C3AED]" size={28} />
                  Competitive Contests
                </h1>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Participate in scheduled multi-problem contests to earn rank & prestige.
                </p>
              </div>

              <Button variant="secondary" size="sm" onClick={fetchContests} disabled={loading}>
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                Refresh Schedule
              </Button>
            </div>

            {/* Content Area */}
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-36 w-full" />
                ))}
              </div>
            ) : error ? (
              <Card hover={false} className="p-8 text-center border-[#EF4444]/20">
                <AlertCircle className="w-10 h-10 text-[#EF4444] mx-auto mb-3" />
                <h3 className="text-base font-bold text-white mb-1">Error Loading Contests</h3>
                <p className="text-xs text-[#A1A1AA] mb-4">{error}</p>
                <Button variant="primary" size="sm" onClick={fetchContests}>
                  Retry
                </Button>
              </Card>
            ) : contests.length === 0 ? (
              <Card hover={false} className="p-12 text-center border-white/[0.08]">
                <Trophy size={40} className="text-[#71717A] mx-auto mb-3" />
                <h3 className="text-base font-bold text-white mb-1">No Active Contests</h3>
                <p className="text-xs text-[#A1A1AA]">Check back soon for upcoming platform contests!</p>
              </Card>
            ) : (
              <motion.div
                className="space-y-4"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
              >
                {contests.map((c) => (
                  <motion.div key={c.id} variants={staggerItem}>
                    <Card hover={true} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                      <div className="space-y-3 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge
                            variant={
                              c.status === 'RUNNING'
                                ? 'danger'
                                : c.status === 'UPCOMING'
                                ? 'primary'
                                : 'neutral'
                            }
                          >
                            {c.status}
                          </Badge>

                          {c.isRegistered && (
                            <Badge variant="success" icon={CheckCircle}>
                              REGISTERED
                            </Badge>
                          )}

                          <Badge variant="neutral">
                            {c.difficulty || 'Mixed'}
                          </Badge>
                        </div>

                        <div>
                          <h3 className="text-lg font-black text-white hover:text-[#06B6D4] transition-colors">
                            {c.title}
                          </h3>
                          <p className="text-xs text-[#A1A1AA] mt-1 line-clamp-2">
                            {c.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-6 text-xs text-[#A1A1AA] font-mono">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={14} className="text-[#7C3AED]" />
                            {new Date(c.startTime).toLocaleString()}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Clock size={14} className="text-[#EC4899]" />
                            {c.durationMinutes} Minutes
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Users size={14} className="text-[#22C55E]" />
                            {c.participantCount} Participants
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
                        {c.status === 'UPCOMING' && (
                          <>
                            <Button
                              variant={c.isRegistered ? 'secondary' : 'primary'}
                              onClick={() => handleRegister(c.id, c.isRegistered)}
                              disabled={actionLoading === c.id}
                            >
                              {actionLoading === c.id ? 'Updating...' : c.isRegistered ? 'Unregister' : 'Register Now'}
                            </Button>

                            <Button
                              variant="outline"
                              onClick={() => navigate(`/contests/${c.id}/lobby`)}
                            >
                              Enter Lobby
                            </Button>
                          </>
                        )}

                        {c.status === 'RUNNING' && (
                          <Button
                            variant="primary"
                            onClick={() => navigate(`/contests/${c.id}/workspace`)}
                          >
                            <PlayCircle size={18} />
                            Enter Contest Workspace
                          </Button>
                        )}

                        {c.status === 'FINISHED' && (
                          <Button
                            variant="secondary"
                            onClick={() => navigate(`/contests/${c.id}/workspace`)}
                          >
                            View Problems & Standings
                          </Button>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Contests;

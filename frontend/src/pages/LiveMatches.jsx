/**
 * Live Matches Page — Cyber Luxury Spectator Hub
 * Displays real-time active competitive duels with live pulse badges, spectator counts,
 * timer duration, and spectator mode entry triggers.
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
  Eye, Radio, Users, Clock, Swords, RefreshCw,
  AlertCircle
} from 'lucide-react';
import { pageTransition, staggerContainer, staggerItem } from '../animations/animations';

const formatDuration = (seconds) => {
  if (!seconds || seconds <= 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const LiveMatches = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [liveMatches, setLiveMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLiveMatches = async () => {
    if (!user?.token) return;
    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.get('http://localhost:5000/api/matches/live', config);
      setLiveMatches(data.liveMatches || []);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load live active matches.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveMatches();
    const interval = setInterval(fetchLiveMatches, 10000);
    return () => clearInterval(interval);
  }, [user?.token]);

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
                  <div className="relative flex items-center justify-center">
                    <Radio className="text-[#EF4444] animate-pulse" size={26} />
                    <span className="absolute w-3 h-3 bg-[#EF4444] rounded-full animate-ping opacity-75" />
                  </div>
                  Live Matches
                </h1>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Spectate live competitive duels in real-time. Completely read-only.
                </p>
              </div>

              <Button variant="secondary" size="sm" onClick={fetchLiveMatches} disabled={loading}>
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                Refresh List
              </Button>
            </div>

            {/* Content Area */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-44 w-full" />
                ))}
              </div>
            ) : error ? (
              <Card hover={false} className="p-8 text-center border-[#EF4444]/20">
                <AlertCircle className="w-10 h-10 text-[#EF4444] mx-auto mb-3" />
                <h3 className="text-base font-bold text-white mb-1">Error Loading Live Matches</h3>
                <p className="text-xs text-[#A1A1AA] mb-4">{error}</p>
                <Button variant="primary" size="sm" onClick={fetchLiveMatches}>
                  Retry
                </Button>
              </Card>
            ) : liveMatches.length === 0 ? (
              <Card hover={false} className="p-12 text-center border-white/[0.08]">
                <div className="w-16 h-16 rounded-2xl bg-[#18181B] border border-white/[0.08] flex items-center justify-center mx-auto mb-4 text-[#71717A]">
                  <Swords size={32} />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">No Active Duels Currently</h3>
                <p className="text-xs text-[#A1A1AA] mb-6 max-w-md mx-auto">
                  There are no ongoing duels at this moment. Start a public duel or challenge a friend to create a live match!
                </p>
                <Button variant="primary" onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                </Button>
              </Card>
            ) : (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
              >
                {liveMatches.map((m) => (
                  <motion.div key={m.id} variants={staggerItem}>
                    <Card hover={true} className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <Badge variant="primary">
                          {m.difficulty} Mode
                        </Badge>

                        <div className="flex items-center gap-3 font-mono text-xs">
                          <span className="flex items-center gap-1 text-[#A1A1AA]">
                            <Clock size={14} className="text-[#06B6D4]" />
                            {formatDuration(m.currentDuration)}
                          </span>
                          <Badge variant="neutral" icon={Users}>
                            {m.spectatorCount}
                          </Badge>
                        </div>
                      </div>

                      {/* Players vs Banner */}
                      <div className="flex items-center justify-between py-3 px-4 rounded-2xl bg-[#09090B] border border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/30 text-[#A855F7] font-black font-mono text-xs flex items-center justify-center">
                            P1
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{m.player1.username}</p>
                            <p className="text-[10px] text-[#A1A1AA] font-mono">{m.player1.rating} ELO</p>
                          </div>
                        </div>

                        <span className="text-xs font-black text-[#EC4899] font-mono px-2">VS</span>

                        <div className="flex items-center gap-3 text-right">
                          <div>
                            <p className="text-sm font-bold text-white">{m.player2.username}</p>
                            <p className="text-[10px] text-[#A1A1AA] font-mono">{m.player2.rating} ELO</p>
                          </div>
                          <div className="w-9 h-9 rounded-xl bg-[#06B6D4]/20 border border-[#06B6D4]/30 text-[#38BDF8] font-black font-mono text-xs flex items-center justify-center">
                            P2
                          </div>
                        </div>
                      </div>

                      {/* Watch Action */}
                      <Button
                        variant="primary"
                        className="w-full"
                        onClick={() => navigate(`/match/${m.id}?mode=spectator`)}
                      >
                        <Eye size={18} />
                        Watch Live Spectator
                      </Button>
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

export default LiveMatches;

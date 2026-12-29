/**
 * Contest Lobby Page — Cyber Luxury Pre-Contest Environment
 * Displays live countdown timer, contest specifications, participant counts, and automated workspace redirect.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import {
  Trophy, Calendar, Clock, Users, ArrowLeft, ShieldCheck,
  AlertCircle, PlayCircle
} from 'lucide-react';
import { pageTransition } from '../animations/animations';

const formatCountdown = (totalSeconds) => {
  if (totalSeconds <= 0) return '00:00:00';
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const ContestLobby = () => {
  const { id: contestId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [lobby, setLobby] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [countdownSeconds, setCountdownSeconds] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchLobby = async () => {
    if (!user?.token || !contestId) return;
    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.get(`http://localhost:5000/api/contests/${contestId}/lobby`, config);
      setLobby(data);
      setCountdownSeconds(data.countdownSeconds || 0);
      setLoading(false);

      if (data.status === 'RUNNING') {
        navigate(`/contests/${contestId}/workspace`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load contest lobby.');
      setLoading(false);
    }
  };

  const { socket } = useSocket();

  useEffect(() => {
    if (!socket || !contestId) return;

    socket.emit('join_contest_room', { contestId });

    const onContestStarted = (data) => {
      if (data.contestId === contestId) {
        navigate(`/contests/${contestId}/workspace`);
      }
    };

    socket.on('contest_started', onContestStarted);

    return () => {
      socket.off('contest_started', onContestStarted);
    };
  }, [socket, contestId, navigate]);

  // Countdown timer tick
  useEffect(() => {
    if (countdownSeconds <= 0) return;

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          fetchLobby();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdownSeconds]);

  const handleToggleRegistration = async () => {
    if (!user?.token || !lobby) return;
    try {
      setActionLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const endpoint = lobby.isRegistered ? '/api/contests/unregister' : '/api/contests/register';
      await axios.post(`http://localhost:5000${endpoint}`, { contestId }, config);

      await fetchLobby();
      setActionLoading(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#09090B]">
        <Navbar />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6">
            <Skeleton className="h-10 w-36" />
            <Skeleton className="h-96 w-full" />
          </main>
        </div>
      </div>
    );
  }

  if (error || !lobby) {
    return (
      <div className="min-h-screen flex flex-col bg-[#09090B]">
        <Navbar />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 flex items-center justify-center p-6">
            <Card hover={false} className="max-w-md text-center p-8 border-[#EF4444]/20">
              <AlertCircle className="w-12 h-12 text-[#EF4444] mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Lobby Error</h3>
              <p className="text-xs text-[#A1A1AA] mb-6">{error || 'Contest lobby not found'}</p>
              <Button variant="primary" onClick={() => navigate('/contests')}>
                Return to Contests List
              </Button>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B]">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-4xl mx-auto w-full space-y-6">
          <motion.div className="space-y-6" {...pageTransition}>
            {/* Back button */}
            <button
              onClick={() => navigate('/contests')}
              className="flex items-center gap-2 text-xs font-bold text-[#A1A1AA] hover:text-white transition-colors cursor-pointer font-mono"
            >
              <ArrowLeft size={16} />
              Back to Contests
            </button>

            {/* Main Lobby Card */}
            <Card hover={false} className="p-8 space-y-8 border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant={lobby.status === 'RUNNING' ? 'danger' : 'primary'}>
                      {lobby.status} LOBBY
                    </Badge>
                    <Badge variant="neutral">
                      {lobby.difficulty} Difficulty
                    </Badge>
                  </div>
                  <h1 className="text-2xl font-black text-white">{lobby.title}</h1>
                </div>

                {lobby.isRegistered && (
                  <Badge variant="success" icon={ShieldCheck}>
                    Registered & Ready
                  </Badge>
                )}
              </div>

              {/* Countdown Banner */}
              <div className="text-center py-8 rounded-2xl bg-gradient-to-b from-[#18181B] via-[#18181B] to-[#7C3AED]/15 border border-white/[0.08] space-y-2 shadow-2xl">
                <p className="text-xs font-bold text-[#A1A1AA] uppercase tracking-widest font-mono">
                  Contest Begins In
                </p>
                <div className="text-4xl md:text-5xl font-mono font-black text-gradient tracking-widest">
                  {formatCountdown(countdownSeconds)}
                </div>
                <p className="text-xs text-[#71717A] font-mono pt-2">
                  Start Time: {new Date(lobby.startTime).toLocaleString()}
                </p>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                <div className="p-4 rounded-2xl bg-[#09090B] border border-white/[0.08] space-y-1">
                  <span className="text-[#71717A] block font-sans text-[11px]">Duration</span>
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <Clock size={16} className="text-[#EC4899]" />
                    {lobby.durationMinutes} Minutes
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#09090B] border border-white/[0.08] space-y-1">
                  <span className="text-[#71717A] block font-sans text-[11px]">Problems</span>
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <Trophy size={16} className="text-[#06B6D4]" />
                    {lobby.problemCount} Algorithmic Tasks
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#09090B] border border-white/[0.08] space-y-1">
                  <span className="text-[#71717A] block font-sans text-[11px]">Registered Participants</span>
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <Users size={16} className="text-[#22C55E]" />
                    {lobby.participantCount} Coders
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider font-mono">
                  Contest Description & Rules
                </h3>
                <p className="text-xs text-white leading-relaxed bg-[#09090B] p-4 rounded-2xl border border-white/[0.08]">
                  {lobby.description}
                </p>
              </div>

              {/* Action */}
              <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-[#A1A1AA]">
                  {lobby.isRegistered
                    ? 'You are registered! When the countdown reaches 00:00:00, you will be automatically redirected to the contest workspace.'
                    : 'Register now to participate and submit code during the contest.'}
                </p>

                {lobby.status === 'RUNNING' ? (
                  <Button
                    variant="primary"
                    className="w-full sm:w-auto"
                    onClick={() => navigate(`/contests/${contestId}/workspace`)}
                  >
                    <PlayCircle size={18} />
                    Enter Workspace
                  </Button>
                ) : (
                  <Button
                    variant={lobby.isRegistered ? 'secondary' : 'primary'}
                    className="w-full sm:w-auto"
                    onClick={handleToggleRegistration}
                    disabled={actionLoading}
                  >
                    {actionLoading
                      ? 'Updating...'
                      : lobby.isRegistered
                      ? 'Unregister'
                      : 'Register For Contest'}
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default ContestLobby;

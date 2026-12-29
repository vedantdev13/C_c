/**
 * MatchRoom Page — Cyber Luxury Multi-Language Competitive Coding Environment
 * Features split workspace layout, dark glass status badges, Monaco/VS Code aesthetic editor integration,
 * console output drawer, and Framer Motion modal victory screen.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import {
  Clock, ArrowLeft, Play, Send,
  CheckCircle, XCircle, Code2, FileText, Trophy, Terminal, Eye, Users, LogOut,
} from 'lucide-react';
import { pageTransition } from '../animations/animations';

// ─── Constants ──────────────────────────────────────────────────────────────

const LANGUAGE_OPTIONS = [
  { id: 'javascript', name: 'JavaScript' },
  { id: 'python', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'cpp', name: 'C++' },
  { id: 'kotlin', name: 'Kotlin' },
];

const REACTION_EMOJIS = ['🔥', '😂', '😮', '👏', '💀', '❤️'];



// ─── Component ──────────────────────────────────────────────────────────────

const MatchRoom = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const isSpectatorParam = location.search.includes('mode=spectator');

  // ── Match state
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSpectatorMode, setIsSpectatorMode] = useState(isSpectatorParam);
  const [spectatorCount, setSpectatorCount] = useState(0);

  // ── Forfeit / Exit Modal
  const [showExitModal, setShowExitModal] = useState(false);
  const [isForfeiting, setIsForfeiting] = useState(false);

  // ── Spectator code state map: { [userId]: { code, language } }
  const [spectatorCodeMap, setSpectatorCodeMap] = useState({});
  const [activeSpectatedUser, setActiveSpectatedUser] = useState(null);

  // ── Timer & presence
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [opponentStatus, setOpponentStatus] = useState('CONNECTED');

  // ── Match result modal
  const [matchResult, setMatchResult] = useState(null);

  // ── Live Reactions state
  const [activeReactions, setActiveReactions] = useState([]);
  const [lastReactionSentAt, setLastReactionSentAt] = useState(0);

  // ── Language & Code state, initialized empty for all supported languages.
  //    Matches start with an empty editor; player writes solution from scratch.
  const [selectedLang, setSelectedLang] = useState('javascript');
  const [codeByLang, setCodeByLang] = useState({
    javascript: '',
    python: '',
    java: '',
    cpp: '',
    kotlin: '',
  });

  // ── Output console & execution state
  const [executionOutput, setExecutionOutput] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // ─── Fetch match details ──────────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;
    const fetchMatch = async () => {
      if (!user?.token) return;
      try {
        setLoading(true);
        setError(null);

        const config = { headers: { Authorization: `Bearer ${user.token}` } };

        try {
          const { data } = await axios.get(`http://localhost:5000/api/match/${roomId}`, config);

          if (isMounted) {
            setMatchData(data);
            setSecondsRemaining(data.remainingSeconds);

            if (data.status !== 'ACTIVE') {
              const isWinner = data.winner?._id === user.id || data.winner === user.id;
              setMatchResult({
                isWinner,
                reason: data.reason || (isWinner ? 'Victory!' : 'Match completed'),
                status: data.status,
                ratingChange: data.ratingChange,
                ratingChanges: data.ratingChanges,
                winnerUsername: data.winnerUsername || data.winner?.username,
                loserUsername: data.loserUsername,
              });
            }
          }
        } catch (apiErr) {
          if (apiErr.response?.status === 403 || isSpectatorParam) {
            if (isMounted) setIsSpectatorMode(true);
          } else {
            throw apiErr;
          }
        }

        if (isMounted) setLoading(false);
      } catch (err) {
        if (isMounted) {
          if (isSpectatorParam) {
            setIsSpectatorMode(true);
            setLoading(false);
          } else {
            setError(err.response?.data?.message || 'Failed to load match room');
            setLoading(false);
          }
        }
      }
    };

    fetchMatch();
    return () => { isMounted = false; };
  }, [roomId, user?.token, user?.id, isSpectatorParam]);

  // ─── Timer tick ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (secondsRemaining <= 0 || matchResult) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsRemaining, matchResult]);

  // ─── Socket listeners ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket || !roomId) return;

    if (isSpectatorMode) {
      socket.emit('join_as_spectator', { matchId: roomId });
    } else {
      socket.emit('join_match_room', { matchId: roomId });
    }

    const onSpectatorRoomState = (data) => {
      setIsSpectatorMode(true);
      setSecondsRemaining(data.remainingSeconds || 0);
      setSpectatorCount(data.spectatorCount || 0);
      if (data.playerCode) {
        setSpectatorCodeMap(data.playerCode);
      }
      setMatchData({
        roomId: data.matchId,
        difficulty: data.difficulty,
        problem: data.problem,
        players: data.players || [],
        isSpectator: true,
      });
      if (data.players && data.players.length > 0) {
        setActiveSpectatedUser(data.players[0].userId);
      }
    };

    const onSpectatorCountUpdated = (data) => {
      if (data.matchId === roomId) {
        setSpectatorCount(data.spectatorCount);
      }
    };

    const onSpectatorCodeUpdate = (data) => {
      setSpectatorCodeMap((prev) => ({
        ...prev,
        [data.userId]: { code: data.code, language: data.language, username: data.username },
      }));
    };

    const onCodeRunning = () => {
      setIsExecuting(true);
      setExecutionOutput({ status: 'RUNNING', message: 'Executing code against test cases...' });
    };

    const onCodeResult = (result) => {
      setIsExecuting(false);
      setExecutionOutput({ type: 'RUN', ...result });
    };

    const onSubmissionResult = (result) => {
      setIsExecuting(false);
      setExecutionOutput({ type: 'SUBMIT', ...result });
    };

    const onPresenceChanged = (data) => {
      if (data?.players && user?.id) {
        const opp = data.players.find((p) => p.userId !== user.id);
        if (opp) setOpponentStatus(opp.status);
      }
      if (data?.remainingSeconds !== undefined) {
        setSecondsRemaining(data.remainingSeconds);
      }
      if (data?.spectatorCount !== undefined) {
        setSpectatorCount(data.spectatorCount);
      }
    };

    const onPlayerSubmitted = (data) => {
      setExecutionOutput({
        type: 'SPECTATOR_EVENT',
        message: `${data.username} submitted solution (${data.language}) — ${data.allPassed ? 'PASSED ALL TEST CASES!' : 'Tests Failed'}`,
        allPassed: data.allPassed,
      });
    };

    const onMatchWon = (data) => {
      setMatchResult({
        isWinner: true,
        reason: data.reason || 'You passed all test cases!',
        ratingChange: data.ratingChange,
        ratingChanges: data.ratingChanges || { winner: data.ratingChange || 15, loser: -15 },
        winnerUsername: data.winnerUsername || user?.username || 'You',
        loserUsername: data.loserUsername || 'Opponent',
        status: 'FINISHED',
      });
    };

    const onMatchLost = (data) => {
      setMatchResult({
        isWinner: false,
        reason: data.reason || 'Opponent solved the problem first.',
        ratingChange: data.ratingChange,
        ratingChanges: data.ratingChanges || { winner: 15, loser: data.ratingChange || -15 },
        winnerUsername: data.winnerUsername || 'Opponent',
        loserUsername: data.loserUsername || user?.username || 'You',
        status: 'FINISHED',
      });
    };

    const onMatchCompleted = (data) => {
      const isWinner = data.winnerId === user?.id;
      setMatchResult({
        isWinner,
        reason: data.reason || 'Match completed',
        ratingChange: data.ratingChanges
          ? (isWinner ? data.ratingChanges.winner : data.ratingChanges.loser)
          : undefined,
        ratingChanges: data.ratingChanges,
        winnerUsername: data.winnerUsername,
        loserUsername: data.loserUsername,
        status: 'FINISHED',
      });
    };

    const onMatchAbandoned = (data) => {
      const isWinner = data.winnerId === user?.id;
      const ratingChange = data.ratingChanges
        ? (isWinner ? data.ratingChanges.winner : data.ratingChanges.loser)
        : undefined;
      setMatchResult((prev) => {
        if (prev && prev.ratingChange !== undefined) return prev;
        return {
          isWinner,
          reason: data.reason || 'Match abandoned',
          ratingChange,
          status: 'ABANDONED',
        };
      });
    };

    const onForfeitAcknowledged = () => {
      setIsForfeiting(false);
      setShowExitModal(false);
      navigate('/dashboard');
    };

    const onReactionReceived = (data) => {
      setActiveReactions((prev) => [...prev, data]);
      setTimeout(() => {
        setActiveReactions((prev) => prev.filter((r) => r.id !== data.id));
      }, 2500);
    };

    socket.on('spectator_room_state', onSpectatorRoomState);
    socket.on('spectator_count_updated', onSpectatorCountUpdated);
    socket.on('spectator_code_update', onSpectatorCodeUpdate);
    socket.on('player_submitted', onPlayerSubmitted);
    socket.on('code_running', onCodeRunning);
    socket.on('code_result', onCodeResult);
    socket.on('submission_result', onSubmissionResult);
    socket.on('player_presence_changed', onPresenceChanged);
    socket.on('match_won', onMatchWon);
    socket.on('match_lost', onMatchLost);
    socket.on('match_completed', onMatchCompleted);
    socket.on('match_abandoned', onMatchAbandoned);
    socket.on('forfeit_acknowledged', onForfeitAcknowledged);
    socket.on('reaction_received', onReactionReceived);

    return () => {
      if (isSpectatorMode) {
        socket.emit('leave_as_spectator', { matchId: roomId });
      }
      socket.off('spectator_room_state', onSpectatorRoomState);
      socket.off('spectator_count_updated', onSpectatorCountUpdated);
      socket.off('spectator_code_update', onSpectatorCodeUpdate);
      socket.off('player_submitted', onPlayerSubmitted);
      socket.off('code_running', onCodeRunning);
      socket.off('code_result', onCodeResult);
      socket.off('submission_result', onSubmissionResult);
      socket.off('player_presence_changed', onPresenceChanged);
      socket.off('match_won', onMatchWon);
      socket.off('match_lost', onMatchLost);
      socket.off('match_completed', onMatchCompleted);
      socket.off('match_abandoned', onMatchAbandoned);
      socket.off('forfeit_acknowledged', onForfeitAcknowledged);
      socket.off('reaction_received', onReactionReceived);
    };
  }, [socket, roomId, user?.id, isSpectatorMode, navigate]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleSendReaction = (emoji) => {
    if (!socket || !roomId) return;
    const now = Date.now();
    if (now - lastReactionSentAt < 2000) return; // 2s cooldown
    setLastReactionSentAt(now);
    socket.emit('send_reaction', { roomId, emoji });
  };

  const handleConfirmForfeit = () => {
    if (!socket || !roomId || isForfeiting) return;
    setIsForfeiting(true);
    socket.emit('forfeit_match', { roomId, matchId: roomId });
  };

  const handleCodeChange = (newCode) => {
    if (isSpectatorMode) return;
    setCodeByLang((prev) => ({ ...prev, [selectedLang]: newCode }));
    if (socket && roomId) {
      socket.emit('code_update', { roomId, code: newCode, language: selectedLang });
    }
  };

  const handleLanguageChange = (e) => {
    if (isSpectatorMode) return;
    setSelectedLang(e.target.value);
  };

  const handleRunCode = () => {
    if (isSpectatorMode || !socket || !roomId || !!matchResult) return;
    setIsExecuting(true);
    socket.emit('run_code', { roomId, code: currentCode, language: selectedLang });
  };

  const handleSubmitCode = () => {
    if (isSpectatorMode || !socket || !roomId || !!matchResult) return;
    setIsExecuting(true);
    socket.emit('submit_code', { roomId, code: currentCode, language: selectedLang });
  };

  // ─── Derived values ───────────────────────────────────────────────────────

  const currentCode = isSpectatorMode
    ? (spectatorCodeMap[activeSpectatedUser]?.code || '// Waiting for player code update...')
    : (codeByLang[selectedLang] ?? '');

  const currentLang = isSpectatorMode
    ? (spectatorCodeMap[activeSpectatedUser]?.language || 'javascript')
    : selectedLang;

  const formatTime = (totalSec) => {
    const mins = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const secs = (totalSec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // ─── Loading / Error states ───────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090B] text-white">
        <div className="flex flex-col items-center gap-3">
          <Clock className="animate-spin text-[#06B6D4]" size={36} />
          <p className="text-sm font-semibold text-[#A1A1AA]">Loading competitive match environment...</p>
        </div>
      </div>
    );
  }

  if (error && !isSpectatorMode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090B] p-6">
        <Card hover={false} className="max-w-md text-center p-8 border-[#EF4444]/20">
          <XCircle className="w-12 h-12 text-[#EF4444] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Restricted</h2>
          <p className="text-sm text-[#A1A1AA] mb-6">{error}</p>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            Return to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  const problem = matchData?.problem || {
    title: 'Two Sum',
    difficulty: matchData?.difficulty || 'Easy',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }],
    constraints: ['2 ≤ nums.length ≤ 10⁴', 'Only one valid answer exists.'],
  };

  const playersList = matchData?.players || [];
  const opponentName = matchData?.opponent?.username || playersList[1]?.username || 'Opponent';
  const opponentRating = matchData?.opponent?.rating || playersList[1]?.rating || 1200;

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <motion.div className="min-h-screen flex flex-col bg-[#09090B]" {...pageTransition}>

      {/* ═══ Header Bar ═══ */}
      <div className="bg-[#111827] border-b border-white/[0.08] px-6 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (isSpectatorMode) {
                navigate('/live');
              } else {
                setShowExitModal(true);
              }
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-[#A1A1AA] hover:text-white transition-colors cursor-pointer font-mono"
          >
            <ArrowLeft size={16} />
            {isSpectatorMode ? 'Back to Live List' : 'Dashboard'}
          </button>
          <div className="h-4 w-px bg-white/[0.1]" />

          {isSpectatorMode ? (
            <Badge variant="secondary" icon={Eye}>
              SPECTATOR MODE (READ ONLY)
            </Badge>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-pulse" />
                <span className="text-xs font-black text-white tracking-wider font-mono">ACTIVE DUEL</span>
              </div>

              <Button
                variant="danger"
                size="sm"
                onClick={() => setShowExitModal(true)}
                disabled={isExecuting || !!matchResult}
              >
                <LogOut size={14} /> Exit Match
              </Button>
            </div>
          )}
        </div>

        {/* Live Timer, Spectator Count & Reaction Picker */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18181B] border border-white/[0.08]">
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleSendReaction(emoji)}
                disabled={Date.now() - lastReactionSentAt < 2000}
                className="text-xs sm:text-sm px-1 py-0.5 rounded hover:bg-white/10 transition-transform active:scale-125 disabled:opacity-40 cursor-pointer"
                title="Send Live Reaction (2s cooldown)"
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#18181B] border border-white/[0.08]">
            <Users size={14} className="text-[#06B6D4]" />
            <span className="text-xs font-bold text-white font-mono">{spectatorCount} Watching</span>
          </div>

          <div className="flex items-center gap-2 font-mono">
            <Clock size={16} className={secondsRemaining < 120 ? 'text-[#EF4444] animate-pulse' : 'text-[#7C3AED]'} />
            <span className={`text-sm font-black ${secondsRemaining < 120 ? 'text-[#EF4444]' : 'text-white'}`}>
              {formatTime(secondsRemaining)}
            </span>
          </div>
        </div>

        {/* Player Header Info */}
        {!isSpectatorMode ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-bold text-white">{opponentName}</p>
              <p className="text-[10px] text-[#A1A1AA] font-mono">{opponentRating} ELO</p>
            </div>
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/30 flex items-center justify-center text-[#A855F7] font-bold text-xs font-mono">
                {opponentName.slice(0, 2).toUpperCase()}
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#111827] ${
                  opponentStatus === 'CONNECTED' ? 'bg-[#22C55E]' : 'bg-[#EF4444]'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="text-xs text-[#A1A1AA] font-mono">
            Spectating Match: #{roomId.slice(-6)}
          </div>
        )}
      </div>

      {/* ═══ Main Content Grid (Split 40% Problem / 60% Code Editor) ═══ */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">

        {/* Left Column — Problem Statement (40%) */}
        <div className="lg:col-span-5 border-r border-white/[0.08] p-6 overflow-y-auto space-y-6 bg-[#111827]">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-black text-white tracking-tight">{problem.title}</h1>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  problem.difficulty === 'Easy'
                    ? 'success'
                    : problem.difficulty === 'Medium'
                    ? 'warning'
                    : 'danger'
                }
              >
                {problem.difficulty}
              </Badge>
              {problem.estimatedTime && (
                <Badge variant="neutral" icon={Clock}>
                  {problem.estimatedTime}
                </Badge>
              )}
            </div>
          </div>

          {/*
            FIX (Issue 1 — Problem Description Visibility):
            Card hardcodes bg-[#FFFFFF] in its base className. In Tailwind v4, utility classes
            sharing the same CSS property are resolved by stylesheet order (not HTML order),
            making overrides via className unpredictable. The `!` modifier forces !important
            on the override, guaranteeing the dark card background wins regardless of ordering.
            The description text uses an explicit color class for the same reason.
          */}
          <Card hover={false} className="p-5 space-y-3 !bg-[#18181B] border-white/[0.08]">
            <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <FileText size={14} className="text-[#06B6D4]" />
              Problem Description
            </h3>
            <p className="text-xs text-[#E4E4E7] leading-relaxed whitespace-pre-line font-normal">
              {problem.description}
            </p>
          </Card>

          {problem.examples && problem.examples.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider font-mono">Examples</h3>
              {problem.examples.map((ex, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#18181B] border border-white/[0.08] text-xs font-mono space-y-2">
                  <div>
                    <span className="text-[#71717A]">Input: </span>
                    <span className="text-[#06B6D4] font-bold">{ex.input}</span>
                  </div>
                  <div>
                    <span className="text-[#71717A]">Output: </span>
                    <span className="text-[#22C55E] font-bold">{ex.output}</span>
                  </div>
                  {ex.explanation && (
                    <div className="text-[#A1A1AA] text-[11px] font-sans pt-2 border-t border-white/[0.08]">
                      {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {problem.constraints && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider font-mono">Constraints</h3>
              <ul className="list-disc list-inside text-xs text-[#A1A1AA] font-mono space-y-1">
                {problem.constraints.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column — Code Editor & Execution Console (60%) */}
        <div className="lg:col-span-7 flex flex-col bg-[#09090B]">

          {/* Editor Header Bar */}
          <div className="bg-[#111827] px-6 py-2.5 border-b border-white/[0.08] flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <Code2 size={18} className="text-[#7C3AED]" />

              {isSpectatorMode ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#A1A1AA] font-mono">Viewing Player:</span>
                  {playersList.map((p, idx) => (
                    <button
                      key={p.userId || idx}
                      onClick={() => setActiveSpectatedUser(p.userId)}
                      className={`text-xs px-3 py-1 rounded-xl font-bold font-mono transition-all cursor-pointer ${
                        activeSpectatedUser === p.userId
                          ? 'bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/20'
                          : 'bg-[#18181B] text-[#A1A1AA] hover:text-white border border-white/[0.08]'
                      }`}
                    >
                      {p.username || `Player ${idx + 1}`}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#A1A1AA] font-mono">Language:</span>
                  <select
                    value={selectedLang}
                    onChange={handleLanguageChange}
                    disabled={isExecuting || !!matchResult}
                    className="bg-[#18181B] border border-white/[0.1] rounded-xl px-3 py-1 text-xs text-white font-mono focus:outline-none focus:border-[#7C3AED] cursor-pointer"
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Actions for Active Players / Spectators */}
            <div className="flex items-center gap-2">
              {isSpectatorMode ? (
                <Badge variant="secondary">
                  Read-Only Spectator View ({currentLang.toUpperCase()})
                </Badge>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleRunCode}
                    disabled={isExecuting || !!matchResult}
                  >
                    <Play size={14} /> Run Code
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSubmitCode}
                    disabled={isExecuting || !!matchResult}
                  >
                    <Send size={14} /> Submit
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Monospaced Code Editor Container */}
          <div className="flex-1 p-4 relative font-mono text-sm">
            <div className="w-full h-full bg-[#18181B] border border-white/[0.08] rounded-2xl overflow-hidden shadow-inner">
              <Editor
                height="100%"
                theme="vs-dark"
                language={currentLang === 'cpp' ? 'cpp' : currentLang}
                value={currentCode}
                onChange={(val) => handleCodeChange(val || '')}
                options={{
                  readOnly: isSpectatorMode || isExecuting || !!matchResult,
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
                  lineNumbers: 'on',
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  autoClosingBrackets: 'always',
                  autoClosingQuotes: 'always',
                  autoIndent: 'full',
                  tabSize: 4,
                  insertSpaces: true,
                  formatOnType: true,
                  padding: { top: 12, bottom: 12 },
                  smoothScrolling: true,
                  cursorBlinking: 'smooth',
                }}
                loading={
                  <div className="h-full w-full bg-[#18181B] flex items-center justify-center text-xs text-[#A1A1AA] font-mono">
                    Loading code editor...
                  </div>
                }
              />
            </div>
          </div>

          {/* Console / Output Drawer */}
          <div className="h-48 bg-[#111827] border-t border-white/[0.08] p-4 flex flex-col shadow-lg">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/[0.08]">
              <Terminal size={14} className="text-[#06B6D4]" />
              <span className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider font-mono">
                {isSpectatorMode ? 'Spectator Live Event Feed' : 'Execution Output'}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto font-mono text-xs space-y-2">
              {!executionOutput ? (
                <p className="text-[#71717A] italic">
                  {isSpectatorMode
                    ? 'Watching live events in real-time...'
                    : 'Click "Run Code" to test against visible examples or "Submit" for hidden cases.'}
                </p>
              ) : executionOutput.status === 'RUNNING' ? (
                <div className="flex items-center gap-2 text-[#06B6D4] font-semibold">
                  <Clock className="animate-spin" size={14} />
                  <span>{executionOutput.message}</span>
                </div>
              ) : executionOutput.type === 'SPECTATOR_EVENT' ? (
                <div className="p-2.5 rounded-xl border bg-[#18181B] border-white/[0.08]">
                  <Badge variant={executionOutput.allPassed ? 'success' : 'warning'}>
                    {executionOutput.message}
                  </Badge>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#A1A1AA]">Verdict:</span>
                    <Badge variant={executionOutput.allPassed ? 'success' : 'danger'}>
                      {executionOutput.allPassed
                        ? 'ACCEPTED (Passed All Test Cases)'
                        : executionOutput.verdict || 'WRONG ANSWER'}
                    </Badge>
                  </div>

                  {executionOutput.passedCases !== undefined && (
                    <div className="text-[#A1A1AA]">
                      Test Cases Passed: {executionOutput.passedCases} / {executionOutput.totalCases}
                    </div>
                  )}

                  {executionOutput.results && executionOutput.results.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {executionOutput.results.map((res, i) => (
                        <div
                          key={i}
                          className={`p-2.5 rounded-xl border font-mono text-xs ${
                            res.passed
                              ? 'bg-[#22C55E]/10 border-[#22C55E]/20 text-[#22C55E]'
                              : 'bg-[#EF4444]/10 border-[#EF4444]/20 text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span>Test Case #{res.testCase}</span>
                            <span>{res.passed ? '✓ PASSED' : '✗ FAILED'}</span>
                          </div>
                          {!res.passed && (
                            <div className="mt-2 space-y-1 text-[11px]">
                              <div><span className="text-[#A1A1AA]">Input:</span> <code className="text-white bg-black/40 px-1.5 py-0.5 rounded">{res.input}</code></div>
                              <div><span className="text-[#A1A1AA]">Expected Output:</span> <code className="text-[#22C55E] bg-black/40 px-1.5 py-0.5 rounded">{res.expected}</code></div>
                              <div><span className="text-[#A1A1AA]">Actual Output:</span> <code className="text-[#EF4444] bg-black/40 px-1.5 py-0.5 rounded">{res.actual || '(no output)'}</code></div>
                              {res.error && <div className="text-[#EF4444] mt-1"><span className="font-bold">Error:</span> {res.error}</div>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {executionOutput.userOutput && !executionOutput.results?.length && (
                    <div className="bg-[#18181B] p-2.5 rounded-xl border border-white/[0.08] text-white">
                      Output: {executionOutput.userOutput}
                    </div>
                  )}

                  {executionOutput.error && !executionOutput.results?.length && (
                    <div className="p-2.5 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444]">
                      {executionOutput.error}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ═══ Exit / Forfeit Confirmation Modal ═══ */}
      <Modal
        isOpen={showExitModal}
        onClose={() => !isForfeiting && setShowExitModal(false)}
        title="Leave Match?"
      >
        <div className="space-y-4 text-xs font-mono">
          <p className="text-white font-sans text-sm">
            Leaving before the duel ends will count as a <span className="text-[#EF4444] font-bold">Forfeit</span>.
          </p>

          <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08] space-y-2 text-[#A1A1AA]">
            <div className="font-bold text-white mb-1">Forfeit Penalty:</div>
            <ul className="space-y-1 font-sans">
              <li className="flex items-center gap-2 text-[#EF4444]">
                <XCircle size={14} className="shrink-0 text-[#EF4444]" />
                <span>Match Loss</span>
              </li>
              <li className="flex items-center gap-2 text-[#EF4444]">
                <XCircle size={14} className="shrink-0 text-[#EF4444]" />
                <span>Rating penalty (using existing rating system)</span>
              </li>
              <li className="flex items-center gap-2 text-[#22C55E]">
                <CheckCircle size={14} className="shrink-0 text-[#22C55E]" />
                <span>Opponent immediately wins</span>
              </li>
              <li className="flex items-center gap-2 text-[#38BDF8]">
                <Clock size={14} className="shrink-0 text-[#38BDF8]" />
                <span>Match will end instantly</span>
              </li>
            </ul>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowExitModal(false)}
              disabled={isForfeiting}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmForfeit}
              disabled={isForfeiting}
            >
              {isForfeiting ? 'Forfeiting...' : 'Forfeit & Exit'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ═══ Match Completion Result Modal ═══ */}
      <Modal
        isOpen={!!matchResult}
        onClose={() => navigate(isSpectatorMode ? '/live' : '/dashboard')}
        title={isSpectatorMode ? 'Match Finished' : matchResult?.isWinner ? 'Victory!' : 'Match Completed'}
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-[#7C3AED]/20 text-[#A855F7] border border-[#7C3AED]/30">
            {matchResult?.isWinner ? <Trophy size={36} className="text-[#22C55E]" /> : <XCircle size={36} className="text-[#EF4444]" />}
          </div>

          <h2 className="text-2xl font-black text-white">
            {isSpectatorMode ? 'MATCH CONCLUDED' : matchResult?.isWinner ? 'VICTORY!' : 'DEFEAT'}
          </h2>

          {/* Winner & Loser ELO Breakdown (Requirement 4) */}
          <div className="p-4 rounded-2xl bg-[#09090B] border border-white/[0.08] font-mono space-y-3 text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#22C55E] font-bold flex items-center gap-1.5">
                <Trophy size={14} className="text-[#22C55E]" /> Winner: {matchResult?.winnerUsername || (matchResult?.isWinner ? user?.username : opponentName)}
              </span>
              <span className="text-sm font-black text-[#22C55E]">
                +{matchResult?.ratingChanges?.winner ?? (matchResult?.isWinner ? (matchResult?.ratingChange ?? 15) : 15)} ELO
              </span>
            </div>

            <div className="h-px bg-white/[0.08]" />

            <div className="flex items-center justify-between">
              <span className="text-xs text-[#EF4444] font-bold flex items-center gap-1.5">
                <XCircle size={14} className="text-[#EF4444]" /> Loser: {matchResult?.loserUsername || (matchResult?.isWinner ? opponentName : user?.username)}
              </span>
              <span className="text-sm font-black text-[#EF4444]">
                {matchResult?.ratingChanges?.loser != null
                  ? matchResult.ratingChanges.loser
                  : (!matchResult?.isWinner && matchResult?.ratingChange != null ? matchResult.ratingChange : -15)} ELO
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            className="w-full"
            onClick={() => navigate(isSpectatorMode ? '/live' : '/dashboard')}
          >
            {isSpectatorMode ? 'Back to Live Matches' : 'Return to Dashboard'}
          </Button>
        </div>
      </Modal>

      {/* Floating Live Reactions Overlay */}
      <div className="fixed bottom-6 right-6 pointer-events-none z-50 flex flex-col gap-2 items-end">
        <AnimatePresence>
          {activeReactions.map((r) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: -20, scale: 1.1 }}
              exit={{ opacity: 0, y: -50, scale: 0.8 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#18181B]/95 border border-white/15 text-white shadow-2xl backdrop-blur-md font-mono text-xs"
            >
              <span className="text-lg animate-bounce">{r.emoji}</span>
              <span className="font-bold text-[#38BDF8]">{r.username}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </motion.div>
  );
};

export default MatchRoom;

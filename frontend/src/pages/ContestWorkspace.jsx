/**
 * Contest Workspace Page — Cyber Luxury Multi-Problem Competitive Coding Environment
 * Features Problem Navigator Tabs (A, B, C, D), Submission History tab, live ICPC standings modal,
 * contest analytics modal, and verdict console.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import {
  Clock, ArrowLeft, Play, Send, CheckCircle, XCircle, Code2, FileText,
  Trophy, Terminal, History, BarChart2, ShieldCheck, AlertCircle, RefreshCw, X
} from 'lucide-react';
import { pageTransition } from '../animations/animations';

const LANGUAGE_OPTIONS = [
  { id: 'javascript', name: 'JavaScript' },
  { id: 'python', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'cpp', name: 'C++' },
];

const DEFAULT_STARTERS = {
  javascript: 'function solve(input) {\n  // Write your solution here\n  return input;\n}',
  python: 'def solve(input):\n    # Write your solution here\n    return input',
  java: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}',
};

const ContestWorkspace = () => {
  const { id: contestId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  // Contest & Problems State
  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected Problem Index (0 for 'A', 1 for 'B', etc.)
  const [activeProblemIdx, setActiveProblemIdx] = useState(0);

  // Time & Timer
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  // Submissions State per problem
  const [userSubmissions, setUserSubmissions] = useState([]);
  const [standings, setStandings] = useState([]);
  const [showStandingsModal, setShowStandingsModal] = useState(false);

  // Right column tab: 'editor' vs 'history'
  const [rightTab, setRightTab] = useState('editor');

  // Code & Language state per problem and per language
  const [selectedLang, setSelectedLang] = useState('javascript');
  const [codeMap, setCodeMap] = useState({});

  // Execution & Output state
  const [executionOutput, setExecutionOutput] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // Contest Analytics & User Summary state
  const [analytics, setAnalytics] = useState(null);
  const [userSummary, setUserSummary] = useState(null);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);

  // Fetch Contest Details, Submissions, Standings
  const fetchContestData = async () => {
    if (!user?.token || !contestId) return;
    try {
      setLoading(true);
      setError(null);

      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const [cRes, subRes, stRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/contests/${contestId}`, config),
        axios.get(`http://localhost:5000/api/contests/${contestId}/submissions`, config),
        axios.get(`http://localhost:5000/api/contests/${contestId}/standings`, config),
      ]);

      setContest(cRes.data);
      setSecondsRemaining(cRes.data.remainingSeconds || 0);
      setUserSubmissions(subRes.data.submissions || []);
      setStandings(stRes.data.standings || []);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load contest workspace.');
      setLoading(false);
    }
  };

  const fetchAnalyticsData = async () => {
    if (!user?.token || !contestId) return;
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const [anRes, sumRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/contests/${contestId}/analytics`, config),
        axios.get(`http://localhost:5000/api/contests/${contestId}/user-summary`, config),
      ]);

      setAnalytics(anRes.data.analytics);
      setUserSummary(sumRes.data.summary);
    } catch (err) {
      console.error('Failed to fetch contest analytics', err);
    }
  };

  useEffect(() => {
    fetchContestData();
    fetchAnalyticsData();
  }, [contestId, user?.token]);

  // Timer Tick
  useEffect(() => {
    if (secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsRemaining]);

  // Socket listeners for live standings & finished events
  useEffect(() => {
    if (!socket || !contestId) return;

    socket.emit('join_contest_room', { contestId });

    const onStandingsUpdated = (data) => {
      if (data.contestId === contestId && data.standings) {
        setStandings(data.standings);
      }
    };

    const onContestFinished = (data) => {
      if (data.contestId === contestId) {
        setSecondsRemaining(0);
        fetchContestData();
        fetchAnalyticsData();
      }
    };

    socket.on('standings_updated', onStandingsUpdated);
    socket.on('contest_finished', onContestFinished);

    return () => {
      socket.off('standings_updated', onStandingsUpdated);
      socket.off('contest_finished', onContestFinished);
    };
  }, [socket, contestId]);

  const currentProblem = contest?.problems?.[activeProblemIdx] || null;
  const pIndexKey = String.fromCharCode(65 + activeProblemIdx); // 'A', 'B', 'C'

  const currentCode = codeMap[`${activeProblemIdx}_${selectedLang}`] ?? '';

  const handleCodeChange = (newCode) => {
    setCodeMap((prev) => ({
      ...prev,
      [`${activeProblemIdx}_${selectedLang}`]: newCode,
    }));
  };

  const handleRunCode = async () => {
    if (!currentProblem || isExecuting) return;
    setIsExecuting(true);
    setExecutionOutput({ status: 'RUNNING', message: 'Testing solution against example cases...' });

    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.post(
        'http://localhost:5000/api/contests/run-code',
        {
          problemId: currentProblem._id || currentProblem.id,
          code: currentCode,
          language: selectedLang,
        },
        config
      );

      setExecutionOutput({ type: 'RUN', ...data });
    } catch (err) {
      setExecutionOutput({
        type: 'ERROR',
        error: err.response?.data?.message || 'Execution error encountered.',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!currentProblem || isExecuting) return;
    setIsExecuting(true);
    setExecutionOutput({ status: 'RUNNING', message: 'Submitting solution to contest judge...' });

    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const { data } = await axios.post(
        `http://localhost:5000/api/contests/${contestId}/submit`,
        {
          problemId: currentProblem._id || currentProblem.id,
          code: currentCode,
          language: selectedLang,
        },
        config
      );

      setExecutionOutput({ type: 'SUBMIT', ...data });

      // Refresh submissions list & standings
      const [subRes, stRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/contests/${contestId}/submissions`, config),
        axios.get(`http://localhost:5000/api/contests/${contestId}/standings`, config),
      ]);
      setUserSubmissions(subRes.data.submissions || []);
      setStandings(stRes.data.standings || []);
      fetchAnalyticsData();
    } catch (err) {
      setExecutionOutput({
        type: 'ERROR',
        error: err.response?.data?.message || 'Submission failed.',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const formatTime = (totalSec) => {
    const hrs = Math.floor(totalSec / 3600).toString().padStart(2, '0');
    const mins = Math.floor((totalSec % 3600) / 60).toString().padStart(2, '0');
    const secs = (totalSec % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090B] text-white">
        <div className="flex flex-col items-center gap-3">
          <Clock className="animate-spin text-[#06B6D4]" size={36} />
          <p className="text-sm font-semibold text-[#A1A1AA]">Loading contest workspace environment...</p>
        </div>
      </div>
    );
  }

  if (error || !contest) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090B] p-6">
        <Card hover={false} className="max-w-md text-center p-8 border-[#EF4444]/20">
          <AlertCircle className="w-12 h-12 text-[#EF4444] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Error</h2>
          <p className="text-sm text-[#A1A1AA] mb-6">{error || 'Contest environment unavailable.'}</p>
          <Button variant="primary" onClick={() => navigate('/contests')}>
            Return to Contests List
          </Button>
        </Card>
      </div>
    );
  }

  const filteredSubmissions = userSubmissions.filter(
    (s) => (s.problemId?._id || s.problemId) === (currentProblem?._id || currentProblem?.id)
  );

  return (
    <motion.div className="min-h-screen flex flex-col bg-[#09090B]" {...pageTransition}>
      {/* ═══ Header Bar ═══ */}
      <div className="bg-[#111827] border-b border-white/[0.08] px-6 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/contests')}
            className="flex items-center gap-1.5 text-xs font-bold text-[#A1A1AA] hover:text-white transition-colors cursor-pointer font-mono"
          >
            <ArrowLeft size={16} />
            Contests
          </button>
          <div className="h-4 w-px bg-white/[0.1]" />

          <div className="flex items-center gap-3">
            <h1 className="text-base font-black text-white">{contest.title}</h1>
            <Badge variant={contest.status === 'RUNNING' ? 'danger' : 'neutral'}>
              {contest.status}
            </Badge>
          </div>
        </div>

        {/* Timer & Modals */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 font-mono bg-[#18181B] border border-white/[0.08] px-3.5 py-1.5 rounded-full">
            <Clock size={16} className={secondsRemaining < 600 ? 'text-[#EF4444] animate-pulse' : 'text-[#7C3AED]'} />
            <span className={`text-sm font-black ${secondsRemaining < 600 ? 'text-[#EF4444]' : 'text-white'}`}>
              {formatTime(secondsRemaining)}
            </span>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowStandingsModal(true)}
          >
            <Trophy size={14} /> Standings
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAnalyticsModal(true)}
          >
            <BarChart2 size={14} /> Analytics
          </Button>
        </div>
      </div>

      {/* ═══ Problem Navigator Tabs (A, B, C, D) ═══ */}
      <div className="bg-[#09090B] border-b border-white/[0.08] px-6 py-2 flex items-center gap-2 overflow-x-auto">
        {contest.problems?.map((p, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const isActive = idx === activeProblemIdx;
          const isSolved = userSubmissions.some(
            (sub) => (sub.problemId?._id || sub.problemId) === (p._id || p.id) && sub.verdict === 'ACCEPTED'
          );

          return (
            <button
              key={p._id || idx}
              onClick={() => {
                setActiveProblemIdx(idx);
                setExecutionOutput(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer select-none ${
                isActive
                  ? 'bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/25 border border-white/10'
                  : 'bg-[#18181B] text-[#A1A1AA] hover:text-white hover:bg-white/[0.04] border border-white/[0.08]'
              }`}
            >
              <span>Problem {letter}: {p.title}</span>
              {isSolved && <CheckCircle size={14} className="text-[#22C55E]" />}
            </button>
          );
        })}
      </div>

      {/* ═══ Main Content Grid (Split 40% Problem / 60% Code Editor) ═══ */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        {/* Left Column — Selected Problem Statement (40%) */}
        <div className="lg:col-span-5 border-r border-white/[0.08] p-6 overflow-y-auto space-y-6 bg-[#111827]">
          {currentProblem ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-black text-white">
                  Problem {pIndexKey}: {currentProblem.title}
                </h2>
                <Badge
                  variant={
                    currentProblem.difficulty === 'Easy'
                      ? 'success'
                      : currentProblem.difficulty === 'Medium'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  {currentProblem.difficulty}
                </Badge>
              </div>

              <Card hover={false} className="p-5 space-y-3 bg-[#18181B] border-white/[0.08]">
                <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                  <FileText size={14} className="text-[#06B6D4]" />
                  Task Description
                </h3>
                <p className="text-xs text-white leading-relaxed whitespace-pre-line font-normal font-sans">
                  {currentProblem.description}
                </p>
              </Card>

              {currentProblem.examples && currentProblem.examples.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider font-mono">Examples</h3>
                  {currentProblem.examples.map((ex, idx) => (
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

              {currentProblem.constraints && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider font-mono">Constraints</h3>
                  <ul className="list-disc list-inside text-xs text-[#A1A1AA] font-mono space-y-1">
                    {currentProblem.constraints.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[#A1A1AA]">No problem selected.</p>
          )}
        </div>

        {/* Right Column — Code Editor & Submissions History (60%) */}
        <div className="lg:col-span-7 flex flex-col bg-[#09090B]">
          {/* Header Bar */}
          <div className="bg-[#111827] px-6 py-2.5 border-b border-white/[0.08] flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setRightTab('editor')}
                className={`text-xs font-bold px-3 py-1 rounded-xl transition-all cursor-pointer font-mono ${
                  rightTab === 'editor'
                    ? 'bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/20'
                    : 'bg-[#18181B] text-[#A1A1AA] hover:text-white border border-white/[0.08]'
                }`}
              >
                Code Editor
              </button>
              <button
                onClick={() => setRightTab('history')}
                className={`text-xs font-bold px-3 py-1 rounded-xl transition-all cursor-pointer font-mono ${
                  rightTab === 'history'
                    ? 'bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/20'
                    : 'bg-[#18181B] text-[#A1A1AA] hover:text-white border border-white/[0.08]'
                }`}
              >
                Submissions ({filteredSubmissions.length})
              </button>

              {rightTab === 'editor' && (
                <div className="flex items-center gap-2 ml-4">
                  <span className="text-xs text-[#A1A1AA] font-mono">Language:</span>
                  <select
                    value={selectedLang}
                    onChange={(e) => setSelectedLang(e.target.value)}
                    disabled={isExecuting || contest.status !== 'RUNNING'}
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

            {/* Actions for Editor */}
            {rightTab === 'editor' && (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleRunCode}
                  disabled={isExecuting || contest.status !== 'RUNNING'}
                >
                  <Play size={14} /> Test Case Run
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitCode}
                  disabled={isExecuting || contest.status !== 'RUNNING'}
                >
                  <Send size={14} /> Submit Solution
                </Button>
              </div>
            )}
          </div>

          {rightTab === 'editor' ? (
            <>
              {/* Code Textarea */}
              <div className="flex-1 p-4 relative font-mono text-sm">
                <textarea
                  value={currentCode}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  disabled={isExecuting || contest.status !== 'RUNNING'}
                  placeholder="Write your solution here..."
                  className="w-full h-full bg-[#18181B] border border-white/[0.08] rounded-2xl p-4 text-white font-mono text-sm leading-relaxed resize-none outline-none focus:border-[#7C3AED] focus:ring-3 focus:ring-[#7C3AED]/25 transition-all shadow-inner"
                  spellCheck={false}
                />
              </div>

              {/* Console Drawer */}
              <div className="h-44 bg-[#111827] border-t border-white/[0.08] p-4 flex flex-col shadow-lg">
                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/[0.08]">
                  <Terminal size={14} className="text-[#06B6D4]" />
                  <span className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider font-mono">
                    Contest Execution Verdict
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto font-mono text-xs space-y-2">
                  {!executionOutput ? (
                    <p className="text-[#71717A] italic">
                      Click "Submit Solution" to evaluate against hidden contest testcases.
                    </p>
                  ) : executionOutput.status === 'RUNNING' ? (
                    <div className="flex items-center gap-2 text-[#06B6D4] font-semibold">
                      <Clock className="animate-spin" size={14} />
                      <span>{executionOutput.message}</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#A1A1AA]">Verdict:</span>
                        <Badge variant={executionOutput.allPassed ? 'success' : 'danger'}>
                          {executionOutput.allPassed
                            ? 'ACCEPTED (100% Testcases Passed)'
                            : executionOutput.verdict || 'WRONG ANSWER'}
                        </Badge>
                      </div>

                      {executionOutput.passedCases !== undefined && (
                        <div className="text-[#A1A1AA]">
                          Test Cases Passed: {executionOutput.passedCases} / {executionOutput.totalCases}
                        </div>
                      )}

                      {executionOutput.userOutput && (
                        <div className="bg-[#18181B] p-2.5 rounded-xl border border-white/[0.08] text-white">
                          Output: {executionOutput.userOutput}
                        </div>
                      )}

                      {executionOutput.error && (
                        <div className="p-2.5 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444]">
                          {executionOutput.error}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Submissions History Tab */
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <History size={16} className="text-[#06B6D4]" />
                Your Submissions for Problem {pIndexKey}
              </h3>

              {filteredSubmissions.length === 0 ? (
                <Card hover={false} className="p-8 text-center border-white/[0.08]">
                  <p className="text-xs text-[#71717A] italic">No submissions made for Problem {pIndexKey} yet.</p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {filteredSubmissions.map((sub) => (
                    <Card key={sub._id} className="p-4 flex items-center justify-between font-mono text-xs border-white/[0.08]">
                      <div className="flex items-center gap-3">
                        <Badge variant={sub.verdict === 'ACCEPTED' ? 'success' : 'danger'}>
                          {sub.verdict}
                        </Badge>
                        <div>
                          <span className="text-[#A1A1AA] block text-[10px]">
                            {sub.language.toUpperCase()} · Passed {sub.passedTestCases}/{sub.totalTestCases} cases
                          </span>
                        </div>
                      </div>

                      <div className="text-right text-[#71717A] text-[11px]">
                        {new Date(sub.submittedAt).toLocaleTimeString()}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Standings Modal */}
      <Modal
        isOpen={showStandingsModal}
        onClose={() => setShowStandingsModal(false)}
        title="Live ICPC Contest Standings"
      >
        <div className="overflow-y-auto max-h-[60vh]">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#A1A1AA] text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Participant</th>
                <th className="py-3 px-4 text-center">Solved</th>
                <th className="py-3 px-4 text-center">Penalty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.08]">
              {standings.map((st) => (
                <tr key={st.userId} className={st.userId === user?.id ? 'bg-[#7C3AED]/15 border-l-2 border-l-[#7C3AED]' : ''}>
                  <td className="py-3 px-4 font-bold text-[#A855F7]">#{st.rank}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-white">{st.username}</span>
                    <span className="text-[10px] text-[#A1A1AA] block">{st.rating} ELO</span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-[#22C55E]">
                    {st.solvedCount}
                  </td>
                  <td className="py-3 px-4 text-center text-[#A1A1AA]">
                    {st.totalPenalty} min
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Analytics Modal */}
      <Modal
        isOpen={showAnalyticsModal}
        onClose={() => setShowAnalyticsModal(false)}
        title="Contest Analytics & Participant Summary"
      >
        <div className="space-y-6 font-mono text-xs max-h-[60vh] overflow-y-auto">
          {userSummary && (
            <div className="p-4 rounded-2xl bg-[#09090B] border border-white/[0.08] space-y-3">
              <h4 className="text-xs font-bold text-[#06B6D4] uppercase tracking-wider font-sans">
                Your Performance Summary
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Final Rank</span>
                  <span className="text-sm font-bold text-white">#{userSummary.finalRank}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Solved Problems</span>
                  <span className="text-sm font-bold text-[#22C55E]">{userSummary.solvedCount}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Penalty Time</span>
                  <span className="text-sm font-bold text-[#EC4899]">{userSummary.totalPenalty} min</span>
                </div>
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Total Score</span>
                  <span className="text-sm font-bold text-[#C084FC]">{userSummary.totalScore} PTS</span>
                </div>
              </div>
            </div>
          )}

          {analytics && (
            <div className="p-4 rounded-2xl bg-[#09090B] border border-white/[0.08] space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                Official Contest Statistics
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Total Participants</span>
                  <span className="text-sm font-bold text-white">{analytics.totalParticipants}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Submissions</span>
                  <span className="text-sm font-bold text-white">{analytics.totalSubmissions}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Accepted</span>
                  <span className="text-sm font-bold text-[#22C55E]">{analytics.acceptedSubmissions}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#18181B] border border-white/[0.08]">
                  <span className="text-[#71717A] block text-[10px]">Acceptance Rate</span>
                  <span className="text-sm font-bold text-[#06B6D4]">{analytics.acceptanceRate}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

    </motion.div>
  );
};

export default ContestWorkspace;

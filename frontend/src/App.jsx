/**
 * App.jsx — Root component with routing
 * Preserves all existing routes and auth guards.
 * Adds page components, AnimatePresence for transitions, and /signup route.
 */
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './contexts/AuthContext';

/* Page components */
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import MatchRoom from './pages/MatchRoom';
import Leaderboard from './pages/Leaderboard';
import MatchHistory from './pages/MatchHistory';
import Profile from './pages/Profile';
import LiveMatches from './pages/LiveMatches';
import Contests from './pages/Contests';
import ContestLobby from './pages/ContestLobby';
import ContestWorkspace from './pages/ContestWorkspace';

const App = () => {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] font-sans antialiased">
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>

          {/* LOGIN ROUTE */}
          <Route
            path="/"
            element={
              user ? <Navigate to="/dashboard" /> : <Login />
            }
          />

          {/* SIGNUP ROUTE */}
          <Route
            path="/signup"
            element={
              user ? <Navigate to="/dashboard" /> : <Signup />
            }
          />

          {/* DASHBOARD */}
          <Route
            path="/dashboard"
            element={
              user ? <Dashboard /> : <Navigate to="/" />
            }
          />

          {/* CONTESTS */}
          <Route
            path="/contests"
            element={
              user ? <Contests /> : <Navigate to="/" />
            }
          />

          {/* CONTEST LOBBY */}
          <Route
            path="/contests/:id/lobby"
            element={
              user ? <ContestLobby /> : <Navigate to="/" />
            }
          />

          {/* CONTEST WORKSPACE */}
          <Route
            path="/contests/:id/workspace"
            element={
              user ? <ContestWorkspace /> : <Navigate to="/" />
            }
          />

          {/* WATCH LIVE SPECTATOR */}
          <Route
            path="/live"
            element={
              user ? <LiveMatches /> : <Navigate to="/" />
            }
          />

          {/* PROFILE */}
          <Route
            path="/profile"
            element={
              user ? <Profile /> : <Navigate to="/" />
            }
          />

          {/* LEADERBOARD */}
          <Route
            path="/leaderboard"
            element={
              user ? <Leaderboard /> : <Navigate to="/" />
            }
          />

          {/* MATCH HISTORY */}
          <Route
            path="/history"
            element={
              user ? <MatchHistory /> : <Navigate to="/" />
            }
          />

          {/* MATCH ROOM */}
          <Route
            path="/match/:roomId"
            element={
              user ? <MatchRoom /> : <Navigate to="/" />
            }
          />

          {/* FALLBACK */}
          <Route path="*" element={<Navigate to="/" />} />

        </Routes>
      </AnimatePresence>
    </div>
  );
};

export default App;

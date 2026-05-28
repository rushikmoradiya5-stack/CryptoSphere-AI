import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Watchlist from './pages/Watchlist';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import Markets from './pages/Markets';
import TradeHistory from './pages/TradeHistory';
import AIAnalysis from './pages/AIAnalysis';
import Alerts from './pages/Alerts';
import SplashScreen from './components/SplashScreen';

/**
 * App Root Component.
 * Wraps the route system with the Redux state Provider and sets up standard redirects.
 * Public routes: /login, /register.
 * Protected routes: /dashboard, /portfolio, /watchlist, /analytics, /profile.
 *
 * @returns {React.ReactElement} The main App component structure.
 */
function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Show splash for 2.6 seconds, then transition fade out
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
      // Wait for transition duration (700ms) before unmounting
      const removeTimer = setTimeout(() => {
        setShowSplash(false);
      }, 700);
      return () => clearTimeout(removeTimer);
    }, 2600);
    return () => clearTimeout(fadeTimer);
  }, []);

  return (
    <Provider store={store}>
      {showSplash && <SplashScreen isFadingOut={isFadingOut} />}
      <Router>
        <Routes>
          {/* Public authentication views */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Secure dashboard views */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portfolio"
            element={
              <ProtectedRoute>
                <Portfolio />
              </ProtectedRoute>
            }
          />
          <Route
            path="/watchlist"
            element={
              <ProtectedRoute>
                <Watchlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alerts"
            element={
              <ProtectedRoute>
                <Alerts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
  path="/history"
  element={
    <ProtectedRoute>
      <TradeHistory />
    </ProtectedRoute>
  }
/>
          <Route
  path="/markets"
  element={
    <ProtectedRoute>
      <Markets />
    </ProtectedRoute>
  }
/>

<Route
  path="/ai"
  element={
    <ProtectedRoute>
      <AIAnalysis />
    </ProtectedRoute>
  }
/>

          {/* Default and wildcard redirects to dashboard (which redirects to login if unauthenticated) */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;


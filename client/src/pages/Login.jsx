import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { setCredentials, setLoading, setError } from '../redux/authSlice';

/**
 * Login Page Component.
 * Provides user authentication interface. On successful authentication,
 * updates Redux auth state, saves token/user to LocalStorage, and redirects to dashboard.
 *
 * @returns {React.ReactElement} The rendered Login component.
 */
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token, isLoading, error } = useSelector((state) => state.auth);

  // Redirect to dashboard if user is already authenticated
  useEffect(() => {
    if (token) {
      navigate('/dashboard');
    }
  }, [token, navigate]);

  // Clear any existing errors when mounting the login screen
  useEffect(() => {
    dispatch(setError(null));
  }, [dispatch]);

  /**
   * Handles submission of the login form.
   * Performs basic validation, calls the login API, and updates Redux state.
   * @param {React.FormEvent} e - The form submission event.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      dispatch(setError('Please fill in all fields'));
      return;
    }

    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      console.log(`[Login] Submitting credentials for ${email}...`);

      const response = await axiosInstance.post('/auth/login', {
        email,
        password,
      });

      console.log('[Login] Authentication successful. Token received.');
      
      // Dispatch action to update store and localStorage
      dispatch(
        setCredentials({
          user: response.data.user,
          token: response.data.token,
        })
      );

      navigate('/dashboard');
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      console.error('[Login] Error during authentication:', errMsg);
      dispatch(setError(errMsg));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#0F172A] px-4">
      {/* Brand Logo Header */}
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 rounded-full bg-[#3B82F6] flex items-center justify-center shadow-lg shadow-blue-500/20">
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            ></path>
          </svg>
        </div>
        <h1 className="text-2xl font-bold tracking-wider bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          CryptoSphere <span className="text-[#3B82F6]">AI</span>
        </h1>
      </div>

      {/* Card container */}
      <div className="w-full max-w-md bg-[#1E293B] border border-[#334155] rounded-2xl shadow-2xl p-8 transition-all duration-200">
        <h2 className="text-xl font-semibold text-white mb-2">Welcome Back</h2>
        <p className="text-slate-400 text-sm mb-6">
          Sign in to access your crypto psychology dashboard.
        </p>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-950/50 border border-red-500/50 rounded-lg text-red-200 text-sm flex items-center space-x-2 animate-pulse">
            <svg
              className="w-5 h-5 text-red-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              ></path>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email field */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. trader@cryptosphere.ai"
              className="w-full px-4 py-3 bg-[#0F172A] border border-[#334155] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] transition-all duration-200 text-sm"
              disabled={isLoading}
              required
            />
          </div>

          {/* Password field */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-[#0F172A] border border-[#334155] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6] focus:ring-1 focus:ring-[#3B82F6] transition-all duration-200 text-sm"
              disabled={isLoading}
              required
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full py-3 px-4 mt-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white font-medium rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Link to Register page */}
        <div className="mt-8 text-center text-sm text-slate-400">
          New to CryptoSphere?{' '}
          <Link
            to="/register"
            className="text-[#3B82F6] hover:text-blue-400 font-medium transition-all duration-200"
          >
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;

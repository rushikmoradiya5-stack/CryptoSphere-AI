import { createSlice } from '@reduxjs/toolkit';

// Retrieve initial credentials from localStorage if they exist
const storedToken = localStorage.getItem('token') || null;
let storedUser = null;

try {
  const userJson = localStorage.getItem('user');
  storedUser = userJson ? JSON.parse(userJson) : null;
} catch (error) {
  console.error('[AuthSlice] Failed to parse stored user data:', error);
  localStorage.removeItem('user');
}

const initialState = {
  user: storedUser,
  token: storedToken,
  isLoading: false,
  error: null,
};

/**
 * Redux Slice for Managing Authentication State.
 * Handles state updates for setting credentials, logging out, toggling load indicators,
 * and setting error messages.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /**
     * Set the authenticated user's credentials and save them to localStorage.
     * @param {Object} state - Current Redux state.
     * @param {Object} action - Action with payload containing { user, token }.
     */
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.error = null;

      try {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      } catch (error) {
        console.error('[AuthSlice] Failed to persist credentials to localStorage:', error);
      }
    },
    /**
     * Clear user credentials from state and remove them from localStorage.
     * @param {Object} state - Current Redux state.
     */
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;

      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch (error) {
        console.error('[AuthSlice] Failed to remove credentials from localStorage:', error);
      }
    },
    /**
     * Set the loading status.
     * @param {Object} state - Current Redux state.
     * @param {Object} action - Action with payload boolean indicating loading status.
     */
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    /**
     * Set an authentication-related error message.
     * @param {Object} state - Current Redux state.
     * @param {Object} action - Action with payload containing the error message string or null.
     */
    setError: (state, action) => {
      state.error = action.payload;
    },
    /**
     * Update profile details (like balance, emotion score, name, etc.) dynamically.
     * @param {Object} state - Current Redux state.
     * @param {Object} action - Action with payload containing updated fields.
     */
    updateProfile: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        try {
          localStorage.setItem('user', JSON.stringify(state.user));
        } catch (error) {
          console.error('[AuthSlice] Failed to save updated user to localStorage:', error);
        }
      }
    },
  },
});

export const { setCredentials, logout, setLoading, setError, updateProfile } = authSlice.actions;

export default authSlice.reducer;

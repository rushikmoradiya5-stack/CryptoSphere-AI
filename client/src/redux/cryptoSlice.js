import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getTopCoins, getTrendingCoins, getGlobalData } from '../api/coinGeckoAPI';

// ─────────────────────────────────────
// Async thunks
// ─────────────────────────────────────

export const fetchTopCoins = createAsyncThunk(
  'crypto/fetchTopCoins',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getTopCoins();
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchTrendingCoins = createAsyncThunk(
  'crypto/fetchTrendingCoins',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getTrendingCoins();
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchGlobalData = createAsyncThunk(
  'crypto/fetchGlobalData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getGlobalData();
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─────────────────────────────────────
// Slice
// ─────────────────────────────────────

const cryptoSlice = createSlice({
  name: 'crypto',
  initialState: {
    topCoins:      [],
    trendingCoins: [],
    globalData:    null,
    isLoading:     false,
    error:         null,
    lastUpdated:   null
  },
  reducers: {
    clearCryptoError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {

    // fetchTopCoins
    builder
      .addCase(fetchTopCoins.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTopCoins.fulfilled, (state, action) => {
        state.isLoading   = false;
        state.topCoins    = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchTopCoins.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // fetchTrendingCoins
    builder
      .addCase(fetchTrendingCoins.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTrendingCoins.fulfilled, (state, action) => {
        state.isLoading    = false;
        state.trendingCoins = action.payload;
      })
      .addCase(fetchTrendingCoins.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // fetchGlobalData
    builder
      .addCase(fetchGlobalData.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchGlobalData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.globalData = action.payload;
      })
      .addCase(fetchGlobalData.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });
  }
});

export const { clearCryptoError } = cryptoSlice.actions;
export default cryptoSlice.reducer;
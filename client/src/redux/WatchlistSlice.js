import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getWatchlistAPI,
  addToWatchlistAPI,
  removeFromWatchlistAPI,
  updateTargetPriceAPI
} from '../api/WatchlistAPI';

export const fetchWatchlist = createAsyncThunk(
  'watchlist/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await getWatchlistAPI();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const addToWatchlist = createAsyncThunk(
  'watchlist/add',
  async (coinData, { rejectWithValue }) => {
    try {
      return await addToWatchlistAPI(coinData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const removeFromWatchlist = createAsyncThunk(
  'watchlist/remove',
  async (coinId, { rejectWithValue }) => {
    try {
      await removeFromWatchlistAPI(coinId);
      return coinId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateTargetPrice = createAsyncThunk(
  'watchlist/updateTarget',
  async ({ coinId, targetPrice }, { rejectWithValue }) => {
    try {
      return await updateTargetPriceAPI(coinId, targetPrice);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState: {
    items:      [],
    isLoading:  false,
    error:      null,
    successMsg: null
  },
  reducers: {
    clearWatchlistMessages: (state) => {
      state.error      = null;
      state.successMsg = null;
    }
  },
  extraReducers: (builder) => {

    // Fetch
    builder
      .addCase(fetchWatchlist.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchWatchlist.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items     = action.payload.watchlist;
      })
      .addCase(fetchWatchlist.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // Add
    builder
      .addCase(addToWatchlist.fulfilled, (state, action) => {
        state.items.unshift(action.payload.item);
        state.successMsg = action.payload.message;
      })
      .addCase(addToWatchlist.rejected, (state, action) => {
        state.error = action.payload;
      });

    // Remove
    builder
      .addCase(removeFromWatchlist.fulfilled, (state, action) => {
        state.items      = state.items.filter((i) => i.coinId !== action.payload);
        state.successMsg = 'Removed from watchlist';
      })
      .addCase(removeFromWatchlist.rejected, (state, action) => {
        state.error = action.payload;
      });

    // Update target price
    builder
      .addCase(updateTargetPrice.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (i) => i.coinId === action.payload.item.coinId
        );
        if (index !== -1) {
          state.items[index] = action.payload.item;
        }
        state.successMsg = action.payload.message;
      });
  }
});

export const { clearWatchlistMessages } = watchlistSlice.actions;
export default watchlistSlice.reducer;
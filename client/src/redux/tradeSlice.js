import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  buyCoinsAPI,
  sellCoinsAPI,
  getTradeHistoryAPI,
  getPortfolioAPI,
  getBalanceAPI
} from '../api/tradeAPI';

// Async thunks
export const buyCoin = createAsyncThunk(
  'trade/buyCoin',
  async (tradeData, { rejectWithValue }) => {
    try {
      return await buyCoinsAPI(tradeData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const sellCoin = createAsyncThunk(
  'trade/sellCoin',
  async (tradeData, { rejectWithValue }) => {
    try {
      return await sellCoinsAPI(tradeData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchTradeHistory = createAsyncThunk(
  'trade/fetchHistory',
  async (_, { rejectWithValue }) => {
    try {
      return await getTradeHistoryAPI();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPortfolio = createAsyncThunk(
  'trade/fetchPortfolio',
  async (_, { rejectWithValue }) => {
    try {
      return await getPortfolioAPI();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchBalance = createAsyncThunk(
  'trade/fetchBalance',
  async (_, { rejectWithValue }) => {
    try {
      return await getBalanceAPI();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// Slice
const tradeSlice = createSlice({
  name: 'trade',
  initialState: {
    portfolio:    [],
    tradeHistory: [],
    balance:      0,
    isLoading:    false,
    error:        null,
    successMsg:   null
  },
  reducers: {
    clearTradeMessages: (state) => {
      state.error      = null;
      state.successMsg = null;
    }
  },
  extraReducers: (builder) => {

    // Buy coin
    builder
      .addCase(buyCoin.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
        state.successMsg = null;
      })
      .addCase(buyCoin.fulfilled, (state, action) => {
        state.isLoading  = false;
        state.balance    = action.payload.newBalance;
        state.successMsg = action.payload.message;
      })
      .addCase(buyCoin.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // Sell coin
    builder
      .addCase(sellCoin.pending, (state) => {
        state.isLoading  = true;
        state.error      = null;
        state.successMsg = null;
      })
      .addCase(sellCoin.fulfilled, (state, action) => {
        state.isLoading  = false;
        state.balance    = action.payload.newBalance;
        state.successMsg = action.payload.message;
      })
      .addCase(sellCoin.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // Fetch portfolio
    builder
      .addCase(fetchPortfolio.fulfilled, (state, action) => {
        state.portfolio = action.payload.holdings;
      });

    // Fetch history
    builder
      .addCase(fetchTradeHistory.fulfilled, (state, action) => {
        state.tradeHistory = action.payload.trades;
      });

    // Fetch balance
    builder
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.balance = action.payload.balance;
      });
  }
});

export const { clearTradeMessages } = tradeSlice.actions;
export default tradeSlice.reducer;
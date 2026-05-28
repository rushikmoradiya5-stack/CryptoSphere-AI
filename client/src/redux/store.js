import { configureStore } from '@reduxjs/toolkit';
import authReducer      from './authSlice';
import cryptoReducer    from './cryptoSlice';
import tradeReducer     from './tradeSlice';
import watchlistReducer from './WatchlistSlice';
import aiReducer        from './aiSlice';
import alertsReducer     from './alertsSlice';

export const store = configureStore({
  reducer: {
    auth:      authReducer,
    crypto:    cryptoReducer,
    trade:     tradeReducer,
    watchlist: watchlistReducer,
    ai:        aiReducer,
    alerts:    alertsReducer,
  },
  devTools: import.meta.env.MODE !== 'production',
});

export default store;
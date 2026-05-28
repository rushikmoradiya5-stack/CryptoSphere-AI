import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getAlertsAPI,
  createAlertAPI,
  deleteAlertAPI,
  toggleAlertAPI
} from '../api/alertsAPI';

export const fetchAlerts = createAsyncThunk(
  'alerts/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await getAlertsAPI();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createAlert = createAsyncThunk(
  'alerts/create',
  async (alertData, { rejectWithValue }) => {
    try {
      return await createAlertAPI(alertData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteAlert = createAsyncThunk(
  'alerts/delete',
  async (alertId, { rejectWithValue }) => {
    try {
      await deleteAlertAPI(alertId);
      return alertId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const toggleAlertStatus = createAsyncThunk(
  'alerts/toggle',
  async (alertId, { rejectWithValue }) => {
    try {
      return await toggleAlertAPI(alertId);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const alertsSlice = createSlice({
  name: 'alerts',
  initialState: {
    alerts:     [],
    isLoading:  false,
    error:      null,
    successMsg: null
  },
  reducers: {
    clearAlertMessages: (state) => {
      state.error      = null;
      state.successMsg = null;
    }
  },
  extraReducers: (builder) => {
    // Fetch Alerts
    builder
      .addCase(fetchAlerts.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
      })
      .addCase(fetchAlerts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.alerts    = action.payload.alerts;
      })
      .addCase(fetchAlerts.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // Create Alert
    builder
      .addCase(createAlert.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
      })
      .addCase(createAlert.fulfilled, (state, action) => {
        state.isLoading  = false;
        state.alerts.unshift(action.payload.alert);
        state.successMsg = action.payload.message;
      })
      .addCase(createAlert.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // Delete Alert
    builder
      .addCase(deleteAlert.fulfilled, (state, action) => {
        state.alerts     = state.alerts.filter((a) => a._id !== action.payload);
        state.successMsg = 'Alert deleted successfully';
      })
      .addCase(deleteAlert.rejected, (state, action) => {
        state.error = action.payload;
      });

    // Toggle Alert Status
    builder
      .addCase(toggleAlertStatus.fulfilled, (state, action) => {
        const index = state.alerts.findIndex(
          (a) => a._id === action.payload.alert._id
        );
        if (index !== -1) {
          state.alerts[index] = action.payload.alert;
        }
        state.successMsg = action.payload.message;
      })
      .addCase(toggleAlertStatus.rejected, (state, action) => {
        state.error = action.payload;
      });
  }
});

export const { clearAlertMessages } = alertsSlice.actions;
export default alertsSlice.reducer;

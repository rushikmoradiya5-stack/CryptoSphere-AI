import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { analyzeAPI, chatAPI } from '../api/aiAPI';

export const analyzeUser = createAsyncThunk(
  'ai/analyze',
  async (_, { rejectWithValue }) => {
    try {
      return await analyzeAPI();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const sendChatMessage = createAsyncThunk(
  'ai/chat',
  async ({ message, userContext }, { rejectWithValue }) => {
    try {
      return await chatAPI(message, userContext);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    analysis:    null,
    messages:    [],
    isLoading:   false,
    isChatting:  false,
    error:       null
  },
  reducers: {
    clearAIError: (state) => {
      state.error = null;
    },
    addUserMessage: (state, action) => {
      state.messages.push({
        role:    'user',
        content: action.payload,
        time:    new Date().toLocaleTimeString()
      });
    }
  },
  extraReducers: (builder) => {

    // Analyze
    builder
      .addCase(analyzeUser.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
      })
      .addCase(analyzeUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.analysis  = action.payload.data;
      })
      .addCase(analyzeUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload;
      });

    // Chat
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.isChatting = true;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.isChatting = false;
        state.messages.push({
          role:    'ai',
          content: action.payload.response,
          time:    new Date().toLocaleTimeString()
        });
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.isChatting = false;
        state.error      = action.payload;
      });
  }
});

export const { clearAIError, addUserMessage } = aiSlice.actions;
export default aiSlice.reducer;
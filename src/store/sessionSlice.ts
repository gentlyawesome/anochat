/**
 * Session Slice
 * Redux state for session management
 */

import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {SessionStatus} from '../webrtc/types';

interface SessionState {
  sessionId: string | null;
  peerId: string | null;
  status: SessionStatus;
  connectionStartTime: number | null;
  connectionDuration: number;
  reconnectAttempts: number;
}

const initialState: SessionState = {
  sessionId: null,
  peerId: null,
  status: 'idle',
  connectionStartTime: null,
  connectionDuration: 0,
  reconnectAttempts: 0,
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setSessionId: (state, action: PayloadAction<string>) => {
      state.sessionId = action.payload;
    },
    setStatus: (state, action: PayloadAction<SessionStatus>) => {
      state.status = action.payload;

      // Track connection start time
      if (action.payload === 'connected' && !state.connectionStartTime) {
        state.connectionStartTime = Date.now();
      }

      // Reset connection time on disconnect
      if (action.payload === 'disconnected' || action.payload === 'idle') {
        state.connectionStartTime = null;
        state.connectionDuration = 0;
      }
    },
    setPeerId: (state, action: PayloadAction<string | null>) => {
      state.peerId = action.payload;
    },
    setConnectionDuration: (state, action: PayloadAction<number>) => {
      state.connectionDuration = action.payload;
    },
    setReconnectAttempts: (state, action: PayloadAction<number>) => {
      state.reconnectAttempts = action.payload;
    },
    resetSession: () => initialState,
  },
});

export const {
  setSessionId,
  setStatus,
  setPeerId,
  setConnectionDuration,
  setReconnectAttempts,
  resetSession,
} = sessionSlice.actions;

export default sessionSlice.reducer;

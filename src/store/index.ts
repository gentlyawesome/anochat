/**
 * Redux Store Configuration
 */

import {configureStore} from '@reduxjs/toolkit';
import sessionReducer from './sessionSlice';
import webrtcReducer from './webrtcSlice';
import uiReducer from './uiSlice';
import {webrtcMiddleware} from './middleware/webrtcMiddleware';

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    webrtc: webrtcReducer,
    ui: uiReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore MediaStream objects in Redux state
        ignoredActions: [
          'webrtc/setLocalStream',
          'webrtc/setRemoteStream',
        ],
        ignoredPaths: ['webrtc.localStream', 'webrtc.remoteStream'],
      },
    }).concat(webrtcMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

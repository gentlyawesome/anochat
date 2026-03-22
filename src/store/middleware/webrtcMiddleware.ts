/**
 * WebRTC Middleware
 * Bridges WebRTC events to Redux actions
 */

import {Middleware} from '@reduxjs/toolkit';
import WebRTCManager from '../../webrtc/WebRTCManager';
import SessionManager from '../../webrtc/SessionManager';
import ConnectionHandler from '../../webrtc/ConnectionHandler';
import {
  setSessionId,
  setStatus,
  setPeerId,
  setReconnectAttempts,
} from '../sessionSlice';
import {
  setLocalStream,
  setRemoteStream,
  setConnectionState,
  setICEConnectionState,
  setReconnecting,
} from '../webrtcSlice';
import {setError, setMuted, setVideoEnabled} from '../uiSlice';
import {WebRTCError} from '../../webrtc/types';

/**
 * WebRTC Middleware
 * Listens to WebRTC events and dispatches Redux actions
 */
export const webrtcMiddleware: Middleware = store => {
  // Setup WebRTC event listeners

  // Session events
  SessionManager.on('sessionCreated', (sessionId: string) => {
    store.dispatch(setSessionId(sessionId));
  });

  SessionManager.on('sessionStatusChanged', (status: any) => {
    store.dispatch(setStatus(status));
  });

  SessionManager.on('peerMatched', (peerId: string) => {
    store.dispatch(setPeerId(peerId));
  });

  // WebRTC Manager events
  WebRTCManager.on('localStreamObtained', (stream: any) => {
    store.dispatch(setLocalStream(stream));
  });

  WebRTCManager.on('remoteStreamReceived', (stream: any) => {
    store.dispatch(setRemoteStream(stream));
  });

  WebRTCManager.on('error', (error: WebRTCError) => {
    store.dispatch(setError(error.message));
  });

  // Connection Handler events
  ConnectionHandler.on('connectionStateChanged', (state: any) => {
    store.dispatch(setConnectionState(state));
  });

  ConnectionHandler.on('iceConnectionStateChanged', (state: any) => {
    store.dispatch(setICEConnectionState(state));
  });

  ConnectionHandler.on('reconnecting', (attempt: number) => {
    store.dispatch(setReconnecting(true));
    store.dispatch(setReconnectAttempts(attempt));
  });

  ConnectionHandler.on('reconnected', () => {
    store.dispatch(setReconnecting(false));
    store.dispatch(setReconnectAttempts(0));
  });

  ConnectionHandler.on('reconnectionFailed', () => {
    store.dispatch(setReconnecting(false));
    store.dispatch(setError('Failed to reconnect after multiple attempts'));
  });

  return next => action => {
    // Handle actions that trigger WebRTC operations
    switch (action.type) {
      case 'ui/setMuted':
        // Sync with WebRTC manager
        if (action.payload !== store.getState().ui.isMuted) {
          WebRTCManager.toggleMicrophone();
        }
        break;

      case 'ui/setVideoEnabled':
        // Sync with WebRTC manager
        if (action.payload !== store.getState().ui.isVideoEnabled) {
          WebRTCManager.toggleVideo();
        }
        break;
    }

    return next(action);
  };
};

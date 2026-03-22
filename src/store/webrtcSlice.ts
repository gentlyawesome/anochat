/**
 * WebRTC Slice
 * Redux state for WebRTC connections and streams
 */

import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {MediaStream} from 'react-native-webrtc';
import {
  PeerConnectionState,
  ICEConnectionState,
  SignalingState,
} from '../webrtc/types';

interface WebRTCState {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  connectionState: PeerConnectionState;
  iceConnectionState: ICEConnectionState;
  signalingState: SignalingState;
  isReconnecting: boolean;
}

const initialState: WebRTCState = {
  localStream: null,
  remoteStream: null,
  connectionState: 'new',
  iceConnectionState: 'new',
  signalingState: 'stable',
  isReconnecting: false,
};

const webrtcSlice = createSlice({
  name: 'webrtc',
  initialState,
  reducers: {
    setLocalStream: (state, action: PayloadAction<MediaStream | null>) => {
      state.localStream = action.payload;
    },
    setRemoteStream: (state, action: PayloadAction<MediaStream | null>) => {
      state.remoteStream = action.payload;
    },
    setConnectionState: (state, action: PayloadAction<PeerConnectionState>) => {
      state.connectionState = action.payload;
    },
    setICEConnectionState: (
      state,
      action: PayloadAction<ICEConnectionState>,
    ) => {
      state.iceConnectionState = action.payload;
    },
    setSignalingState: (state, action: PayloadAction<SignalingState>) => {
      state.signalingState = action.payload;
    },
    setReconnecting: (state, action: PayloadAction<boolean>) => {
      state.isReconnecting = action.payload;
    },
    resetWebRTC: state => {
      state.localStream = null;
      state.remoteStream = null;
      state.connectionState = 'new';
      state.iceConnectionState = 'new';
      state.signalingState = 'stable';
      state.isReconnecting = false;
    },
  },
});

export const {
  setLocalStream,
  setRemoteStream,
  setConnectionState,
  setICEConnectionState,
  setSignalingState,
  setReconnecting,
  resetWebRTC,
} = webrtcSlice.actions;

export default webrtcSlice.reducer;

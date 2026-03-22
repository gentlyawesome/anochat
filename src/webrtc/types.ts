/**
 * WebRTC Type Definitions
 * Complete TypeScript interfaces for WebRTC functionality
 */

import {MediaStream} from 'react-native-webrtc';

// Session Status
export type SessionStatus =
  | 'idle'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'reconnecting';

// Connection States
export type ConnectionState =
  | 'new'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'failed'
  | 'closed';

export type PeerConnectionState =
  | 'new'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'failed'
  | 'closed';

export type ICEConnectionState =
  | 'new'
  | 'checking'
  | 'connected'
  | 'completed'
  | 'failed'
  | 'disconnected'
  | 'closed';

export type ICEGatheringState = 'new' | 'gathering' | 'complete';

export type SignalingState =
  | 'stable'
  | 'have-local-offer'
  | 'have-remote-offer'
  | 'have-local-pranswer'
  | 'have-remote-pranswer'
  | 'closed';

// Signaling Messages
export interface SDPMessage {
  type: 'offer' | 'answer';
  sdp: string;
  from: string;
}

export interface ICECandidateMessage {
  candidate: string;
  sdpMid: string | null;
  sdpMLineIndex: number | null;
  from: string;
}

// Session Data
export interface SignalingSession {
  sessionId: string;
  peerId: string | null;
  status: SessionStatus;
  offer?: SDPMessage;
  answer?: SDPMessage;
  iceCandidates?: {[key: string]: ICECandidateMessage};
  timestamp: number;
}

// Queue Entry
export interface QueueEntry {
  sessionId: string;
  timestamp: number;
  platform: 'ios' | 'android';
}

// Match Data
export interface MatchData {
  matchId: string;
  caller: string;
  callee: string;
  timestamp: number;
}

// WebRTC Configuration
export interface WebRTCConfig {
  iceServers: RTCIceServer[];
  iceCandidatePoolSize?: number;
  bundlePolicy?: RTCBundlePolicy;
  rtcpMuxPolicy?: RTCRtcpMuxPolicy;
  iceTransportPolicy?: RTCIceTransportPolicy;
}

// Media Stream Info
export interface MediaStreamInfo {
  stream: MediaStream | null;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isFrontCamera: boolean;
}

// Connection Stats
export interface ConnectionStats {
  connectionStartTime: number | null;
  connectionDuration: number;
  reconnectAttempts: number;
  bytesReceived?: number;
  bytesSent?: number;
  packetsLost?: number;
}

// Error Types
export enum WebRTCErrorType {
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  MEDIA_ERROR = 'MEDIA_ERROR',
  CONNECTION_FAILED = 'CONNECTION_FAILED',
  SIGNALING_ERROR = 'SIGNALING_ERROR',
  ICE_FAILED = 'ICE_FAILED',
  PEER_DISCONNECTED = 'PEER_DISCONNECTED',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN',
}

// Custom Error Class
export class WebRTCError extends Error {
  type: WebRTCErrorType;
  originalError?: Error;

  constructor(type: WebRTCErrorType, message: string, originalError?: Error) {
    super(message);
    this.name = 'WebRTCError';
    this.type = type;
    this.originalError = originalError;
  }
}

// Event Types
export interface WebRTCEvents {
  // Session events
  sessionCreated: (sessionId: string) => void;
  sessionStatusChanged: (status: SessionStatus) => void;
  peerMatched: (peerId: string) => void;
  peerDisconnected: () => void;

  // Connection events
  connectionStateChanged: (state: PeerConnectionState) => void;
  iceConnectionStateChanged: (state: ICEConnectionState) => void;
  signalingStateChanged: (state: SignalingState) => void;

  // Media events
  localStreamObtained: (stream: MediaStream) => void;
  remoteStreamReceived: (stream: MediaStream) => void;
  mediaError: (error: WebRTCError) => void;

  // Reconnection events
  reconnecting: (attempt: number) => void;
  reconnected: () => void;
  reconnectionFailed: () => void;

  // Error events
  error: (error: WebRTCError) => void;
}

// Permissions
export interface PermissionStatus {
  camera: boolean;
  microphone: boolean;
}

// WebRTC Manager State
export interface WebRTCManagerState {
  sessionId: string | null;
  peerId: string | null;
  status: SessionStatus;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  connectionState: PeerConnectionState;
  iceConnectionState: ICEConnectionState;
  signalingState: SignalingState;
  isReconnecting: boolean;
  reconnectAttempts: number;
  permissions: PermissionStatus;
}

/**
 * App Constants
 * Central location for all app-wide constants
 */

// Colors (from UI_SPEC.md)
export const COLORS = {
  // Primary colors
  primary: '#00D9FF', // Cyan
  primaryDark: '#00A8CC',
  primaryLight: '#33E0FF',

  // Semantic colors
  success: '#00FF88', // Green
  error: '#FF3B5C', // Red
  warning: '#FFB800', // Yellow

  // Neutral colors
  background: '#0A0E27', // Dark blue-black
  surface: '#1A1F3A', // Lighter dark blue
  surfaceLight: '#2A2F4A',
  
  // Text colors
  textPrimary: '#FFFFFF',
  textSecondary: '#B0B8D4',
  textDisabled: '#6B7280',

  // Status colors
  connecting: '#FFB800', // Yellow
  connected: '#00FF88', // Green
  disconnected: '#FF3B5C', // Red
  waiting: '#00D9FF', // Cyan
};

// Typography
export const FONTS = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
};

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

// WebRTC Configuration
export const STUN_SERVERS = [
  'stun:stun.l.google.com:19302',
  'stun:stun1.l.google.com:19302',
  'stun:stun2.l.google.com:19302',
  'stun:stun3.l.google.com:19302',
  'stun:stun4.l.google.com:19302',
];

// TURN server configuration (will be set via environment or config)
export const TURN_CONFIG = {
  urls: [
    'turn:a.relay.metered.ca:80',
    'turn:a.relay.metered.ca:443',
    'turn:a.relay.metered.ca:443?transport=tcp',
  ],
  // These should be set from environment variables or secure config
  username: '', // Set via updateTURNCredentials()
  credential: '', // Set via updateTURNCredentials()
};

// Reconnection configuration
export const RECONNECTION_CONFIG = {
  maxAttempts: 3,
  delays: [1000, 3000, 6000], // 1s, 3s, 6s = 10s total
  timeout: 10000,
};

// Media constraints
export const MEDIA_CONSTRAINTS = {
  audio: true,
  video: {
    width: {ideal: 1280},
    height: {ideal: 720},
    frameRate: {ideal: 30, max: 30},
    facingMode: 'user', // Front camera by default
  },
};

// Video dimensions
export const VIDEO_DIMENSIONS = {
  // Full-screen remote video
  remote: {
    width: '100%',
    height: '100%',
  },
  // PIP local video (bottom-right)
  local: {
    width: 120,
    height: 160,
  },
};

// Animation durations (ms)
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
};

// Timeouts
export const TIMEOUTS = {
  connectionTimeout: 10000, // 10 seconds
  signalingTimeout: 5000, // 5 seconds
  permissionTimeout: 30000, // 30 seconds
};

// App metadata
export const APP_INFO = {
  name: 'AnoChat',
  version: '1.0.0',
  description: 'Anonymous video chat app',
};

// Firebase paths
export const FIREBASE_PATHS = {
  queue: 'queue',
  sessions: 'sessions',
  matches: 'matches',
};

// Analytics events
export const ANALYTICS_EVENTS = {
  APP_LAUNCH: 'app_launch',
  CONNECTION_ATTEMPT: 'connection_attempt',
  CONNECTION_SUCCESS: 'connection_success',
  CONNECTION_FAILURE: 'connection_failure',
  SKIP_ACTION: 'skip_action',
  RECONNECT_ATTEMPT: 'reconnect_attempt',
  RECONNECT_SUCCESS: 'reconnect_success',
  PERMISSION_DENIED: 'permission_denied',
  ERROR_OCCURRED: 'error_occurred',
};

// Error messages
export const ERROR_MESSAGES = {
  PERMISSION_DENIED: 'Camera and microphone access is required for video chat',
  CONNECTION_FAILED: 'Failed to connect. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
  RECONNECTION_FAILED: 'Failed to reconnect after multiple attempts',
};

/**
 * Analytics Service
 * Firebase Analytics event logging
 */

import analytics from '@react-native-firebase/analytics';
import {ANALYTICS_EVENTS} from '../utils/constants';

/**
 * Log app launch
 */
export const logAppLaunch = async (): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.APP_LAUNCH);
};

/**
 * Log connection attempt
 */
export const logConnectionAttempt = async (sessionId: string): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.CONNECTION_ATTEMPT, {
    session_id: sessionId,
  });
};

/**
 * Log connection success
 */
export const logConnectionSuccess = async (
  sessionId: string,
  peerId: string,
  duration: number,
): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.CONNECTION_SUCCESS, {
    session_id: sessionId,
    peer_id: peerId,
    connection_time: duration,
  });
};

/**
 * Log connection failure
 */
export const logConnectionFailure = async (
  sessionId: string,
  reason: string,
): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.CONNECTION_FAILURE, {
    session_id: sessionId,
    failure_reason: reason,
  });
};

/**
 * Log skip action
 */
export const logSkipAction = async (
  sessionId: string,
  callDuration: number,
): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.SKIP_ACTION, {
    session_id: sessionId,
    call_duration: callDuration,
  });
};

/**
 * Log reconnection attempt
 */
export const logReconnectAttempt = async (
  sessionId: string,
  attempt: number,
): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.RECONNECT_ATTEMPT, {
    session_id: sessionId,
    attempt_number: attempt,
  });
};

/**
 * Log reconnection success
 */
export const logReconnectSuccess = async (
  sessionId: string,
  attempt: number,
): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.RECONNECT_SUCCESS, {
    session_id: sessionId,
    attempt_number: attempt,
  });
};

/**
 * Log permission denied
 */
export const logPermissionDenied = async (
  permission: 'camera' | 'microphone',
): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.PERMISSION_DENIED, {
    permission_type: permission,
  });
};

/**
 * Log error
 */
export const logError = async (
  errorType: string,
  errorMessage: string,
): Promise<void> => {
  await analytics().logEvent(ANALYTICS_EVENTS.ERROR_OCCURRED, {
    error_type: errorType,
    error_message: errorMessage,
  });
};

export default {
  logAppLaunch,
  logConnectionAttempt,
  logConnectionSuccess,
  logConnectionFailure,
  logSkipAction,
  logReconnectAttempt,
  logReconnectSuccess,
  logPermissionDenied,
  logError,
};

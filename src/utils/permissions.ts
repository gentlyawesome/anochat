/**
 * Permissions Utility
 * Helper functions for camera and microphone permissions (iOS only)
 */

import {Platform, Linking, Alert} from 'react-native';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';

/**
 * Check if camera permission is granted
 */
export const checkCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios') {
    return true;
  }

  const result = await check(PERMISSIONS.IOS.CAMERA);
  return result === RESULTS.GRANTED;
};

/**
 * Check if microphone permission is granted
 */
export const checkMicrophonePermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios') {
    return true;
  }

  const result = await check(PERMISSIONS.IOS.MICROPHONE);
  return result === RESULTS.GRANTED;
};

/**
 * Request camera permission
 */
export const requestCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios') {
    return true;
  }

  const result = await request(PERMISSIONS.IOS.CAMERA);
  return result === RESULTS.GRANTED;
};

/**
 * Request microphone permission
 */
export const requestMicrophonePermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios') {
    return true;
  }

  const result = await request(PERMISSIONS.IOS.MICROPHONE);
  return result === RESULTS.GRANTED;
};

/**
 * Request all required permissions
 */
export const requestAllPermissions = async (): Promise<{
  camera: boolean;
  microphone: boolean;
}> => {
  const camera = await requestCameraPermission();
  const microphone = await requestMicrophonePermission();

  return {camera, microphone};
};

/**
 * Open app settings
 */
export const openAppSettings = (): void => {
  Linking.openSettings();
};

/**
 * Show permission rationale alert
 */
export const showPermissionRationale = (
  permission: 'camera' | 'microphone',
): void => {
  const message =
    permission === 'camera'
      ? 'AnoChat needs camera access to enable video chat with other users.'
      : 'AnoChat needs microphone access to enable audio chat with other users.';

  Alert.alert(
    'Permission Required',
    message,
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Open Settings',
        onPress: openAppSettings,
      },
    ],
    {cancelable: true},
  );
};

/**
 * Show permissions denied alert
 */
export const showPermissionsDeniedAlert = (): void => {
  Alert.alert(
    'Permissions Required',
    'AnoChat requires camera and microphone access to work. Please enable them in Settings.',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Open Settings',
        onPress: openAppSettings,
      },
    ],
    {cancelable: false},
  );
};

export default {
  checkCameraPermission,
  checkMicrophonePermission,
  requestCameraPermission,
  requestMicrophonePermission,
  requestAllPermissions,
  openAppSettings,
  showPermissionRationale,
  showPermissionsDeniedAlert,
};

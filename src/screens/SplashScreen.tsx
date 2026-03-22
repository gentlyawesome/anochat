/**
 * Splash Screen
 * App launch, permission requests, Firebase initialization
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useDispatch} from 'react-redux';
import WebRTCManager from '../webrtc/WebRTCManager';
import {initializeFirebase} from '../services/firebase';
import {logAppLaunch, logPermissionDenied} from '../services/analytics';
import {setPermissions, setError, setLoading} from '../store/uiSlice';
import {COLORS} from '../utils/constants';
import {showPermissionsDeniedAlert} from '../utils/permissions';

const SplashScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setIsInitializing(true);

      // Log app launch
      await logAppLaunch();

      // Initialize Firebase
      await initializeFirebase();
      console.log('✅ Firebase initialized');

      // Initialize WebRTC Manager (requests permissions + gets media)
      await WebRTCManager.initialize();
      console.log('✅ WebRTC initialized');

      // Update permissions in Redux
      dispatch(
        setPermissions({
          camera: true,
          microphone: true,
        }),
      );

      setIsInitializing(false);
    } catch (error: any) {
      console.error('❌ Initialization failed:', error);
      setInitError(error.message || 'Failed to initialize app');
      setIsInitializing(false);

      // Log permission denial
      if (error.type === 'PERMISSION_DENIED') {
        await logPermissionDenied('camera');
        showPermissionsDeniedAlert();
      }

      dispatch(setError(error.message));
    }
  };

  const handleStartChat = async () => {
    if (initError) {
      // Retry initialization
      setInitError(null);
      await initializeApp();
      return;
    }

    try {
      dispatch(setLoading(true));
      await WebRTCManager.joinQueue();
      navigation.navigate('Waiting' as never);
    } catch (error: any) {
      console.error('❌ Failed to join queue:', error);
      setInitError(error.message);
      dispatch(setError(error.message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AnoChat</Text>
      <Text style={styles.subtitle}>Anonymous Video Chat</Text>

      {isInitializing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Initializing...</Text>
        </View>
      ) : initError ? (
        <>
          <Text style={styles.error}>{initError}</Text>
          <TouchableOpacity style={styles.button} onPress={handleStartChat}>
            <Text style={styles.buttonText}>Retry</Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleStartChat}>
          <Text style={styles.buttonText}>Start Video Chat</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.disclaimer}>
        Talk to strangers anonymously. Be respectful.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginBottom: 60,
  },
  loadingContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 16,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 40,
  },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  disclaimer: {
    fontSize: 12,
    color: COLORS.textDisabled,
    textAlign: 'center',
    position: 'absolute',
    bottom: 40,
  },
  error: {
    color: COLORS.error,
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
});

export default SplashScreen;

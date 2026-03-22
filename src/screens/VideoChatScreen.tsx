/**
 * Video Chat Screen
 * Main video call interface with controls
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSelector, useDispatch} from 'react-redux';
import {RTCView} from 'react-native-webrtc';
import {RootState} from '../store';
import WebRTCManager from '../webrtc/WebRTCManager';
import SessionManager from '../webrtc/SessionManager';
import {setMuted, setVideoEnabled, setFrontCamera} from '../store/uiSlice';
import {logSkipAction} from '../services/analytics';
import {COLORS} from '../utils/constants';

const VideoChatScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const {localStream, remoteStream, connectionState, iceConnectionState} =
    useSelector((state: RootState) => state.webrtc);
  const {status, connectionDuration} = useSelector(
    (state: RootState) => state.session,
  );
  const {isMuted, isVideoEnabled, isFrontCamera, showControls} = useSelector(
    (state: RootState) => state.ui,
  );

  const [callDuration, setCallDuration] = useState(0);

  // Update call duration every second
  useEffect(() => {
    if (status === 'connected') {
      const interval = setInterval(() => {
        const duration = SessionManager.getConnectionDuration();
        setCallDuration(duration);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [status]);

  // Handle peer disconnection
  useEffect(() => {
    const handlePeerDisconnected = () => {
      console.log('👋 Peer disconnected, returning to waiting...');
      navigation.navigate('Waiting' as never);
    };

    SessionManager.on('peerDisconnected', handlePeerDisconnected);

    return () => {
      SessionManager.off('peerDisconnected', handlePeerDisconnected);
    };
  }, [navigation]);

  const handleNext = async () => {
    try {
      await logSkipAction(
        SessionManager.getSessionId() || '',
        callDuration,
      );
      await WebRTCManager.skipToNext();
      navigation.navigate('Waiting' as never);
    } catch (error) {
      console.error('❌ Failed to skip:', error);
    }
  };

  const handleToggleMute = () => {
    const newMutedState = !isMuted;
    dispatch(setMuted(newMutedState));
    WebRTCManager.toggleMicrophone();
  };

  const handleToggleVideo = () => {
    const newVideoState = !isVideoEnabled;
    dispatch(setVideoEnabled(newVideoState));
    WebRTCManager.toggleVideo();
  };

  const handleSwitchCamera = async () => {
    try {
      await WebRTCManager.switchCamera();
      dispatch(setFrontCamera(!isFrontCamera));
    } catch (error) {
      console.error('❌ Failed to switch camera:', error);
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusText = (): string => {
    if (status === 'connecting') return 'Connecting...';
    if (status === 'connected') return 'Connected';
    if (status === 'reconnecting') return 'Reconnecting...';
    return 'Waiting...';
  };

  const getStatusColor = (): string => {
    if (status === 'connected') return COLORS.connected;
    if (status === 'connecting' || status === 'reconnecting')
      return COLORS.connecting;
    return COLORS.disconnected;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Remote Video (Full Screen) */}
      <View style={styles.remoteVideoContainer}>
        {remoteStream ? (
          <RTCView
            streamURL={remoteStream.toURL()}
            style={styles.remoteVideo}
            objectFit="cover"
          />
        ) : (
          <View style={styles.placeholderContainer}>
            <Text style={styles.placeholderText}>{getStatusText()}</Text>
          </View>
        )}
      </View>

      {/* Local Video (PIP - Bottom Right) */}
      {localStream && (
        <View style={styles.localVideoContainer}>
          <RTCView
            streamURL={localStream.toURL()}
            style={styles.localVideo}
            objectFit="cover"
            mirror={isFrontCamera}
          />
        </View>
      )}

      {/* Status Indicator */}
      <View style={styles.statusContainer}>
        <View style={[styles.statusDot, {backgroundColor: getStatusColor()}]} />
        <Text style={styles.statusText}>{getStatusText()}</Text>
        {status === 'connected' && (
          <Text style={styles.durationText}>{formatDuration(callDuration)}</Text>
        )}
      </View>

      {/* Controls */}
      {showControls && (
        <View style={styles.controlsContainer}>
          {/* Mute Button */}
          <TouchableOpacity
            style={[styles.controlButton, isMuted && styles.controlButtonActive]}
            onPress={handleToggleMute}>
            <Text style={styles.controlButtonText}>
              {isMuted ? '🔇' : '🎤'}
            </Text>
          </TouchableOpacity>

          {/* Video Toggle Button */}
          <TouchableOpacity
            style={[
              styles.controlButton,
              !isVideoEnabled && styles.controlButtonActive,
            ]}
            onPress={handleToggleVideo}>
            <Text style={styles.controlButtonText}>
              {isVideoEnabled ? '📹' : '🚫'}
            </Text>
          </TouchableOpacity>

          {/* Camera Switch Button */}
          <TouchableOpacity
            style={styles.controlButton}
            onPress={handleSwitchCamera}>
            <Text style={styles.controlButtonText}>🔄</Text>
          </TouchableOpacity>

          {/* Next Button */}
          <TouchableOpacity
            style={[styles.controlButton, styles.nextButton]}
            onPress={handleNext}>
            <Text style={styles.controlButtonText}>⏭️</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  remoteVideoContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  remoteVideo: {
    flex: 1,
    backgroundColor: '#000',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  placeholderText: {
    color: COLORS.textSecondary,
    fontSize: 18,
  },
  localVideoContainer: {
    position: 'absolute',
    bottom: 120,
    right: 16,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  localVideo: {
    width: '100%',
    height: '100%',
  },
  statusContainer: {
    position: 'absolute',
    top: 60,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  durationText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginLeft: 8,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonActive: {
    backgroundColor: COLORS.error,
  },
  nextButton: {
    backgroundColor: COLORS.primary,
  },
  controlButtonText: {
    fontSize: 24,
  },
});

export default VideoChatScreen;

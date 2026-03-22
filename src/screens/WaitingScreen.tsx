/**
 * Waiting Screen
 * Queue waiting with "Searching..." animation
 */

import React, {useEffect} from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import {RootState} from '../store';
import SessionManager from '../webrtc/SessionManager';
import SignalingService from '../webrtc/SignalingService';
import {COLORS} from '../utils/constants';

const WaitingScreen = () => {
  const navigation = useNavigation();
  const sessionStatus = useSelector((state: RootState) => state.session.status);

  useEffect(() => {
    // Listen for match
    const handleMatched = (peerId: string) => {
      console.log('🎉 Matched! Navigating to video chat...');
      navigation.navigate('VideoChat' as never);
    };

    SessionManager.on('peerMatched', handleMatched);

    return () => {
      SessionManager.off('peerMatched', handleMatched);
    };
  }, [navigation]);

  // Navigate to VideoChat when status changes to connecting/connected
  useEffect(() => {
    if (sessionStatus === 'connecting' || sessionStatus === 'connected') {
      navigation.navigate('VideoChat' as never);
    }
  }, [sessionStatus, navigation]);

  const handleCancel = async () => {
    await SignalingService.leaveQueue();
    SessionManager.setStatus('idle');
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.text}>Looking for someone...</Text>
      <Text style={styles.subtext}>
        Searching for an available video chat partner
      </Text>

      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
  },
  subtext: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 8,
  },
  cancelButton: {
    position: 'absolute',
    bottom: 60,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.textDisabled,
  },
  cancelText: {
    color: COLORS.textPrimary,
    fontSize: 16,
  },
});

export default WaitingScreen;

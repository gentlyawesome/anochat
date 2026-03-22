/**
 * Media Stream Manager
 * Handles camera and microphone access, stream management
 */

import {EventEmitter} from 'events';
import {
  mediaDevices,
  MediaStream,
  MediaStreamTrack,
} from 'react-native-webrtc';
import {Platform, PermissionsAndroid} from 'react-native';
import {WebRTCError, WebRTCErrorType} from './types';
import {MEDIA_CONSTRAINTS} from '../utils/constants';

class MediaStreamManager extends EventEmitter {
  private localStream: MediaStream | null = null;
  private isAudioEnabled: boolean = true;
  private isVideoEnabled: boolean = true;
  private isFrontCamera: boolean = true;

  /**
   * Request camera and microphone permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);

        const cameraGranted =
          granted['android.permission.CAMERA'] ===
          PermissionsAndroid.RESULTS.GRANTED;
        const audioGranted =
          granted['android.permission.RECORD_AUDIO'] ===
          PermissionsAndroid.RESULTS.GRANTED;

        return cameraGranted && audioGranted;
      }

      // iOS permissions are requested automatically by getUserMedia
      return true;
    } catch (error) {
      console.error('❌ Permission request failed:', error);
      throw new WebRTCError(
        WebRTCErrorType.PERMISSION_DENIED,
        'Failed to request permissions',
        error as Error,
      );
    }
  }

  /**
   * Get user media (camera + microphone)
   */
  async getUserMedia(): Promise<MediaStream> {
    try {
      console.log('📹 Requesting user media...');

      const stream = await mediaDevices.getUserMedia(MEDIA_CONSTRAINTS);

      this.localStream = stream;
      this.isAudioEnabled = true;
      this.isVideoEnabled = true;

      this.emit('localStreamObtained', stream);
      console.log('✅ Local stream obtained:', stream.toURL());

      return stream;
    } catch (error) {
      console.error('❌ Failed to get user media:', error);
      throw new WebRTCError(
        WebRTCErrorType.MEDIA_ERROR,
        'Failed to access camera or microphone',
        error as Error,
      );
    }
  }

  /**
   * Toggle microphone mute/unmute
   */
  toggleAudio(): boolean {
    if (!this.localStream) {
      console.warn('⚠️  No local stream to toggle audio');
      return false;
    }

    const audioTracks = this.localStream.getAudioTracks();
    if (audioTracks.length === 0) {
      console.warn('⚠️  No audio tracks found');
      return false;
    }

    this.isAudioEnabled = !this.isAudioEnabled;
    audioTracks.forEach((track: MediaStreamTrack) => {
      track.enabled = this.isAudioEnabled;
    });

    console.log(`🎤 Audio ${this.isAudioEnabled ? 'enabled' : 'muted'}`);
    return this.isAudioEnabled;
  }

  /**
   * Toggle video on/off
   */
  toggleVideo(): boolean {
    if (!this.localStream) {
      console.warn('⚠️  No local stream to toggle video');
      return false;
    }

    const videoTracks = this.localStream.getVideoTracks();
    if (videoTracks.length === 0) {
      console.warn('⚠️  No video tracks found');
      return false;
    }

    this.isVideoEnabled = !this.isVideoEnabled;
    videoTracks.forEach((track: MediaStreamTrack) => {
      track.enabled = this.isVideoEnabled;
    });

    console.log(`📹 Video ${this.isVideoEnabled ? 'enabled' : 'disabled'}`);
    return this.isVideoEnabled;
  }

  /**
   * Switch between front and back camera
   */
  async switchCamera(): Promise<void> {
    if (!this.localStream) {
      console.warn('⚠️  No local stream to switch camera');
      return;
    }

    try {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        // Use react-native-webrtc's _switchCamera method
        (videoTrack as any)._switchCamera();
        this.isFrontCamera = !this.isFrontCamera;
        console.log(
          `📷 Camera switched to ${this.isFrontCamera ? 'front' : 'back'}`,
        );
      }
    } catch (error) {
      console.error('❌ Failed to switch camera:', error);
      throw new WebRTCError(
        WebRTCErrorType.MEDIA_ERROR,
        'Failed to switch camera',
        error as Error,
      );
    }
  }

  /**
   * Get local stream
   */
  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  /**
   * Check if audio is enabled
   */
  isAudioOn(): boolean {
    return this.isAudioEnabled;
  }

  /**
   * Check if video is enabled
   */
  isVideoOn(): boolean {
    return this.isVideoEnabled;
  }

  /**
   * Check if using front camera
   */
  isFrontCameraActive(): boolean {
    return this.isFrontCamera;
  }

  /**
   * Release local stream and stop all tracks
   */
  releaseStream(): void {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track: MediaStreamTrack) => {
        track.stop();
      });
      this.localStream.release();
      this.localStream = null;
      console.log('🛑 Local stream released');
    }
  }

  /**
   * Reset to initial state
   */
  reset(): void {
    this.releaseStream();
    this.isAudioEnabled = true;
    this.isVideoEnabled = true;
    this.isFrontCamera = true;
  }
}

// Export singleton instance
export default new MediaStreamManager();

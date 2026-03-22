/**
 * Connection Handler
 * Manages reconnection logic with exponential backoff
 */

import {EventEmitter} from 'events';
import {RTCPeerConnection} from 'react-native-webrtc';
import {
  ICEConnectionState,
  PeerConnectionState,
  WebRTCError,
  WebRTCErrorType,
} from './types';
import {RECONNECTION_CONFIG} from '../utils/constants';

class ConnectionHandler extends EventEmitter {
  private reconnectAttempts: number = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private isReconnecting: boolean = false;

  /**
   * Monitor peer connection state
   */
  monitorConnection(peerConnection: RTCPeerConnection): void {
    // Monitor ICE connection state
    peerConnection.addEventListener('iceconnectionstatechange', () => {
      const state = peerConnection.iceConnectionState as ICEConnectionState;
      console.log('🧊 ICE connection state:', state);
      this.emit('iceConnectionStateChanged', state);

      // Handle disconnection
      if (state === 'disconnected' || state === 'failed') {
        this.handleDisconnection(peerConnection);
      }

      // Handle successful connection
      if (state === 'connected' || state === 'completed') {
        this.handleSuccessfulConnection();
      }
    });

    // Monitor peer connection state
    peerConnection.addEventListener('connectionstatechange', () => {
      const state = peerConnection.connectionState as PeerConnectionState;
      console.log('🔗 Peer connection state:', state);
      this.emit('connectionStateChanged', state);

      // Handle connection failure
      if (state === 'failed') {
        this.handleConnectionFailure(peerConnection);
      }

      // Handle successful connection
      if (state === 'connected') {
        this.handleSuccessfulConnection();
      }
    });
  }

  /**
   * Handle disconnection
   */
  private handleDisconnection(peerConnection: RTCPeerConnection): void {
    if (this.isReconnecting) {
      return; // Already attempting reconnection
    }

    console.log('⚠️  Connection disconnected, attempting reconnection...');
    this.attemptReconnection(peerConnection);
  }

  /**
   * Handle connection failure
   */
  private handleConnectionFailure(peerConnection: RTCPeerConnection): void {
    if (this.isReconnecting) {
      return; // Already attempting reconnection
    }

    console.log('❌ Connection failed, attempting reconnection...');
    this.attemptReconnection(peerConnection);
  }

  /**
   * Handle successful connection
   */
  private handleSuccessfulConnection(): void {
    if (this.isReconnecting) {
      console.log('✅ Reconnection successful!');
      this.emit('reconnected');
      this.isReconnecting = false;
      this.reconnectAttempts = 0;

      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
    }
  }

  /**
   * Attempt reconnection with exponential backoff
   */
  private attemptReconnection(peerConnection: RTCPeerConnection): void {
    if (this.reconnectAttempts >= RECONNECTION_CONFIG.maxAttempts) {
      console.log('❌ Max reconnection attempts reached');
      this.emit('reconnectionFailed');
      this.isReconnecting = false;
      this.reconnectAttempts = 0;
      return;
    }

    this.isReconnecting = true;
    this.reconnectAttempts++;

    const delay = RECONNECTION_CONFIG.delays[this.reconnectAttempts - 1];

    console.log(
      `🔄 Reconnection attempt ${this.reconnectAttempts}/${RECONNECTION_CONFIG.maxAttempts} in ${delay}ms`,
    );

    this.emit('reconnecting', this.reconnectAttempts);

    this.reconnectTimer = setTimeout(async () => {
      try {
        // Restart ICE
        await this.restartICE(peerConnection);
        console.log('🔄 ICE restart initiated');
      } catch (error) {
        console.error('❌ ICE restart failed:', error);

        // Try next attempt
        if (this.reconnectAttempts < RECONNECTION_CONFIG.maxAttempts) {
          this.attemptReconnection(peerConnection);
        } else {
          this.emit('reconnectionFailed');
          this.isReconnecting = false;
          this.reconnectAttempts = 0;
        }
      }
    }, delay);
  }

  /**
   * Restart ICE connection
   */
  private async restartICE(peerConnection: RTCPeerConnection): Promise<void> {
    try {
      // Create new offer with iceRestart option
      const offer = await peerConnection.createOffer({iceRestart: true});
      await peerConnection.setLocalDescription(offer);

      // Emit offer for signaling service to send
      this.emit('offerCreated', offer);

      console.log('🔄 ICE restart offer created');
    } catch (error) {
      console.error('❌ Failed to restart ICE:', error);
      throw new WebRTCError(
        WebRTCErrorType.CONNECTION_FAILED,
        'Failed to restart ICE',
        error as Error,
      );
    }
  }

  /**
   * Cancel ongoing reconnection
   */
  cancelReconnection(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.isReconnecting = false;
    this.reconnectAttempts = 0;
    console.log('🛑 Reconnection cancelled');
  }

  /**
   * Check if currently reconnecting
   */
  isCurrentlyReconnecting(): boolean {
    return this.isReconnecting;
  }

  /**
   * Get current reconnection attempt count
   */
  getReconnectAttempts(): number {
    return this.reconnectAttempts;
  }

  /**
   * Reset reconnection state
   */
  reset(): void {
    this.cancelReconnection();
    this.removeAllListeners();
  }
}

// Export singleton instance
export default new ConnectionHandler();

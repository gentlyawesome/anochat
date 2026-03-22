/**
 * Session Manager
 * Manages session lifecycle, IDs, and status tracking
 */

import {v4 as uuidv4} from 'uuid';
import {EventEmitter} from 'events';
import {SessionStatus} from './types';

class SessionManager extends EventEmitter {
  private sessionId: string | null = null;
  private peerId: string | null = null;
  private status: SessionStatus = 'idle';
  private connectionStartTime: number | null = null;

  /**
   * Generate a new session ID
   */
  generateSessionId(): string {
    this.sessionId = uuidv4();
    this.emit('sessionCreated', this.sessionId);
    console.log('📝 Session ID generated:', this.sessionId);
    return this.sessionId;
  }

  /**
   * Get current session ID
   */
  getSessionId(): string | null {
    return this.sessionId;
  }

  /**
   * Set peer ID
   */
  setPeerId(peerId: string): void {
    this.peerId = peerId;
    this.emit('peerMatched', peerId);
    console.log('🤝 Peer matched:', peerId);
  }

  /**
   * Get peer ID
   */
  getPeerId(): string | null {
    return this.peerId;
  }

  /**
   * Update session status
   */
  setStatus(status: SessionStatus): void {
    const previousStatus = this.status;
    this.status = status;

    // Track connection start time
    if (status === 'connected' && !this.connectionStartTime) {
      this.connectionStartTime = Date.now();
    }

    // Reset connection time on disconnect
    if (status === 'disconnected' || status === 'idle') {
      this.connectionStartTime = null;
    }

    this.emit('sessionStatusChanged', status);
    console.log(`📊 Session status: ${previousStatus} → ${status}`);
  }

  /**
   * Get current status
   */
  getStatus(): SessionStatus {
    return this.status;
  }

  /**
   * Get connection duration in seconds
   */
  getConnectionDuration(): number {
    if (!this.connectionStartTime) {
      return 0;
    }
    return Math.floor((Date.now() - this.connectionStartTime) / 1000);
  }

  /**
   * Reset session (for next chat)
   */
  reset(): void {
    const oldSessionId = this.sessionId;
    this.peerId = null;
    this.status = 'idle';
    this.connectionStartTime = null;
    console.log('🔄 Session reset:', oldSessionId);
  }

  /**
   * Clear session completely
   */
  clear(): void {
    this.sessionId = null;
    this.peerId = null;
    this.status = 'idle';
    this.connectionStartTime = null;
    this.removeAllListeners();
    console.log('🧹 Session cleared');
  }
}

// Export singleton instance
export default new SessionManager();

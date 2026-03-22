/**
 * Signaling Service
 * Handles WebRTC signaling via Firebase Realtime Database
 */

import {EventEmitter} from 'events';
import firebase from '@react-native-firebase/app';
import database from '@react-native-firebase/database';
import {
  SDPMessage,
  ICECandidateMessage,
  QueueEntry,
  WebRTCError,
  WebRTCErrorType,
} from './types';
import {FIREBASE_PATHS} from '../utils/constants';

// Database URL for Asia-Southeast region
const DATABASE_URL = 'https://anochat-66dbe-default-rtdb.asia-southeast1.firebasedatabase.app';

/**
 * Get database instance with custom URL
 */
const getDatabase = () => {
  const app = firebase.app();
  return database(app, DATABASE_URL);
};

class SignalingService extends EventEmitter {
  private sessionId: string | null = null;
  private peerId: string | null = null;
  private listeners: Array<() => void> = [];

  /**
   * Join waiting queue
   */
  async joinQueue(sessionId: string): Promise<void> {
    try {
      this.sessionId = sessionId;

      console.log('🔍 Attempting to join queue...');
      console.log('📍 Session ID:', sessionId);
      console.log('📍 Queue path:', `${FIREBASE_PATHS.queue}/${sessionId}`);

      const queueEntry: QueueEntry = {
        sessionId,
        timestamp: database.ServerValue.TIMESTAMP as any,
        platform: 'ios',
      };

      console.log('📦 Queue entry data:', JSON.stringify(queueEntry));

      const db = getDatabase();
      const queueRef = db.ref(`${FIREBASE_PATHS.queue}/${sessionId}`);
      console.log('📍 Using database URL:', DATABASE_URL);
      
      await queueRef.set(queueEntry);

      console.log('✅ Successfully wrote to database!');
      console.log('📝 Joined queue:', sessionId);

      // Listen for matches
      this.listenForMatches();
    } catch (error) {
      console.error('❌ Failed to join queue:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'Failed to join waiting queue',
        error as Error,
      );
    }
  }

  /**
   * Leave waiting queue
   */
  async leaveQueue(): Promise<void> {
    if (!this.sessionId) {
      return;
    }

    try {
      const db = getDatabase();
      await db.ref(`${FIREBASE_PATHS.queue}/${this.sessionId}`).remove();
      console.log('❌ Left queue:', this.sessionId);
    } catch (error) {
      console.error('⚠️  Failed to leave queue:', error);
    }
  }

  /**
   * Listen for match notifications
   */
  private listenForMatches(): void {
    if (!this.sessionId) {
      return;
    }

    const db = getDatabase();
    const matchRef = db.ref(
      `${FIREBASE_PATHS.matches}/${this.sessionId}`,
    );

    const listener = matchRef.on('value', snapshot => {
      const matchData = snapshot.val();
      if (matchData) {
        const peerId =
          matchData.caller === this.sessionId
            ? matchData.callee
            : matchData.caller;

        this.peerId = peerId;
        this.emit('matched', peerId);
        console.log('🎉 Matched with peer:', peerId);

        // Remove from queue
        this.leaveQueue();

        // Start listening for signaling messages
        this.listenForSignaling();
      }
    });

    this.listeners.push(() => matchRef.off('value', listener));
  }

  /**
   * Listen for signaling messages (offer, answer, ICE candidates)
   */
  private listenForSignaling(): void {
    if (!this.sessionId) {
      return;
    }

    const db = getDatabase();
    const sessionRef = db.ref(
      `${FIREBASE_PATHS.sessions}/${this.sessionId}`,
    );

    // Listen for offer
    const offerListener = sessionRef.child('offer').on('value', snapshot => {
      const offer = snapshot.val();
      if (offer) {
        this.emit('offerReceived', offer as SDPMessage);
        console.log('📨 Offer received from:', offer.from);
      }
    });

    // Listen for answer
    const answerListener = sessionRef.child('answer').on('value', snapshot => {
      const answer = snapshot.val();
      if (answer) {
        this.emit('answerReceived', answer as SDPMessage);
        console.log('📨 Answer received from:', answer.from);
      }
    });

    // Listen for ICE candidates
    const iceCandidatesRef = sessionRef.child('iceCandidates');
    const iceListener = iceCandidatesRef.on('child_added', snapshot => {
      const candidate = snapshot.val();
      if (candidate && candidate.from !== this.sessionId) {
        this.emit('iceCandidateReceived', candidate as ICECandidateMessage);
        console.log('🧊 ICE candidate received from:', candidate.from);
      }
    });

    this.listeners.push(
      () => sessionRef.child('offer').off('value', offerListener),
      () => sessionRef.child('answer').off('value', answerListener),
      () => iceCandidatesRef.off('child_added', iceListener),
    );
  }

  /**
   * Send offer to peer
   */
  async sendOffer(offer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerId) {
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'No peer ID available',
      );
    }

    try {
      const sdpMessage: SDPMessage = {
        type: 'offer',
        sdp: offer.sdp!,
        from: this.sessionId!,
      };

      const db = getDatabase();
      await db
        .ref(`${FIREBASE_PATHS.sessions}/${this.peerId}/offer`)
        .set(sdpMessage);

      console.log('📤 Offer sent to:', this.peerId);
    } catch (error) {
      console.error('❌ Failed to send offer:', error);
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'Failed to send offer',
        error as Error,
      );
    }
  }

  /**
   * Send answer to peer
   */
  async sendAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerId) {
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'No peer ID available',
      );
    }

    try {
      const sdpMessage: SDPMessage = {
        type: 'answer',
        sdp: answer.sdp!,
        from: this.sessionId!,
      };

      const db = getDatabase();
      await db
        .ref(`${FIREBASE_PATHS.sessions}/${this.peerId}/answer`)
        .set(sdpMessage);

      console.log('📤 Answer sent to:', this.peerId);
    } catch (error) {
      console.error('❌ Failed to send answer:', error);
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'Failed to send answer',
        error as Error,
      );
    }
  }

  /**
   * Send ICE candidate to peer
   */
  async sendICECandidate(candidate: RTCIceCandidate): Promise<void> {
    if (!this.peerId) {
      // Silently ignore if no peer (might be gathering candidates before match)
      return;
    }

    try {
      const iceMessage: ICECandidateMessage = {
        candidate: candidate.candidate!,
        sdpMid: candidate.sdpMid,
        sdpMLineIndex: candidate.sdpMLineIndex,
        from: this.sessionId!,
      };

      const db = getDatabase();
      await db
        .ref(`${FIREBASE_PATHS.sessions}/${this.peerId}/iceCandidates`)
        .push(iceMessage);

      console.log('🧊 ICE candidate sent to:', this.peerId);
    } catch (error) {
      console.error('⚠️  Failed to send ICE candidate:', error);
      // Don't throw - ICE candidates can fail without breaking connection
    }
  }

  /**
   * Update session status
   */
  async updateStatus(status: string): Promise<void> {
    if (!this.sessionId) {
      return;
    }

    try {
      const db = getDatabase();
      await db
        .ref(`${FIREBASE_PATHS.sessions}/${this.sessionId}/status`)
        .set(status);

      console.log('📊 Status updated:', status);
    } catch (error) {
      console.error('⚠️  Failed to update status:', error);
    }
  }

  /**
   * Clean up session data
   */
  async cleanup(): Promise<void> {
    if (!this.sessionId) {
      return;
    }

    try {
      const db = getDatabase();
      // Remove from queue
      await db.ref(`${FIREBASE_PATHS.queue}/${this.sessionId}`).remove();

      // Remove session data
      await db
        .ref(`${FIREBASE_PATHS.sessions}/${this.sessionId}`)
        .remove();

      console.log('🧹 Session cleaned up:', this.sessionId);
    } catch (error) {
      console.error('⚠️  Failed to cleanup session:', error);
    }

    // Remove all listeners
    this.removeAllListeners();
    this.listeners.forEach(unsubscribe => unsubscribe());
    this.listeners = [];

    this.sessionId = null;
    this.peerId = null;
  }

  /**
   * Get current peer ID
   */
  getPeerId(): string | null {
    return this.peerId;
  }

  /**
   * Get current session ID
   */
  getSessionId(): string | null {
    return this.sessionId;
  }
}

// Export singleton instance
export default new SignalingService();

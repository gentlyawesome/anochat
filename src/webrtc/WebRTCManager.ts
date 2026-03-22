/**
 * WebRTC Manager
 * Core orchestrator for WebRTC peer connections
 */

import {EventEmitter} from 'events';
import {
  RTCPeerConnection,
  RTCIceCandidate,
  RTCSessionDescription,
  MediaStream,
} from 'react-native-webrtc';
import SessionManager from './SessionManager';
import MediaStreamManager from './MediaStreamManager';
import SignalingService from './SignalingService';
import ConnectionHandler from './ConnectionHandler';
import MatchingService from '../services/matchingService';
import {
  WebRTCConfig,
  WebRTCError,
  WebRTCErrorType,
  SDPMessage,
  ICECandidateMessage,
} from './types';
import {STUN_SERVERS, TURN_CONFIG} from '../utils/constants';

class WebRTCManager extends EventEmitter {
  private peerConnection: RTCPeerConnection | null = null;
  private remoteStream: MediaStream | null = null;
  private turnCredentials: {username: string; credential: string} | null = null;

  constructor() {
    super();
    this.setupSignalingListeners();
    this.setupConnectionListeners();
  }

  /**
   * Initialize WebRTC manager
   */
  async initialize(): Promise<void> {
    try {
      console.log('🚀 Initializing WebRTC Manager...');

      // Generate session ID
      const sessionId = SessionManager.generateSessionId();

      // Request permissions
      const permissionsGranted = await MediaStreamManager.requestPermissions();
      if (!permissionsGranted) {
        throw new WebRTCError(
          WebRTCErrorType.PERMISSION_DENIED,
          'Camera and microphone permissions are required',
        );
      }

      // Get user media
      const localStream = await MediaStreamManager.getUserMedia();
      this.emit('localStreamObtained', localStream);

      console.log('✅ WebRTC Manager initialized');
    } catch (error) {
      console.error('❌ Failed to initialize WebRTC Manager:', error);
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Join waiting queue
   */
  async joinQueue(): Promise<void> {
    const sessionId = SessionManager.getSessionId();
    if (!sessionId) {
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'No session ID available',
      );
    }

    try {
      SessionManager.setStatus('waiting');
      await SignalingService.joinQueue(sessionId);
      console.log('📝 Joined waiting queue');

      // Start looking for matches
      await MatchingService.startMatching(sessionId);
    } catch (error) {
      console.error('❌ Failed to join queue:', error);
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Create peer connection
   */
  private createPeerConnection(): RTCPeerConnection {
    const config: WebRTCConfig = {
      iceServers: this.getICEServers(),
      iceCandidatePoolSize: 10,
    };

    const pc = new RTCPeerConnection(config);

    // Add local stream
    const localStream = MediaStreamManager.getLocalStream();
    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });
    }

    // Handle ICE candidates
    pc.addEventListener('icecandidate', event => {
      if (event.candidate) {
        SignalingService.sendICECandidate(event.candidate);
      }
    });

    // Handle remote stream
    pc.addEventListener('track', event => {
      if (event.streams && event.streams[0]) {
        this.remoteStream = event.streams[0];
        this.emit('remoteStreamReceived', this.remoteStream);
        console.log('📺 Remote stream received');
      }
    });

    // Monitor connection state
    ConnectionHandler.monitorConnection(pc);

    this.peerConnection = pc;
    return pc;
  }

  /**
   * Get ICE servers configuration
   */
  private getICEServers(): RTCIceServer[] {
    const iceServers: RTCIceServer[] = STUN_SERVERS.map(url => ({urls: url}));

    // Add TURN servers if credentials are available
    if (this.turnCredentials) {
      TURN_CONFIG.urls.forEach(url => {
        iceServers.push({
          urls: url,
          username: this.turnCredentials!.username,
          credential: this.turnCredentials!.credential,
        });
      });
    }

    return iceServers;
  }

  /**
   * Update TURN server credentials
   */
  updateTURNCredentials(username: string, credential: string): void {
    this.turnCredentials = {username, credential};
    console.log('🔐 TURN credentials updated');
  }

  /**
   * Setup signaling listeners
   */
  private setupSignalingListeners(): void {
    // Listen for match
    SignalingService.on('matched', (peerId: string) => {
      this.handleMatch(peerId);
    });

    // Listen for offer
    SignalingService.on('offerReceived', (offer: SDPMessage) => {
      this.handleOfferReceived(offer);
    });

    // Listen for answer
    SignalingService.on('answerReceived', (answer: SDPMessage) => {
      this.handleAnswerReceived(answer);
    });

    // Listen for ICE candidate
    SignalingService.on(
      'iceCandidateReceived',
      (candidate: ICECandidateMessage) => {
        this.handleICECandidateReceived(candidate);
      },
    );
  }

  /**
   * Setup connection listeners
   */
  private setupConnectionListeners(): void {
    // Listen for reconnection events
    ConnectionHandler.on('reconnecting', (attempt: number) => {
      SessionManager.setStatus('reconnecting');
      this.emit('reconnecting', attempt);
    });

    ConnectionHandler.on('reconnected', () => {
      SessionManager.setStatus('connected');
      this.emit('reconnected');
    });

    ConnectionHandler.on('reconnectionFailed', () => {
      this.handleReconnectionFailed();
    });

    // Listen for ICE restart offer
    ConnectionHandler.on('offerCreated', (offer: RTCSessionDescriptionInit) => {
      SignalingService.sendOffer(offer);
    });

    // Listen for connection state changes
    ConnectionHandler.on('connectionStateChanged', state => {
      this.emit('connectionStateChanged', state);
    });

    ConnectionHandler.on('iceConnectionStateChanged', state => {
      this.emit('iceConnectionStateChanged', state);
    });
  }

  /**
   * Handle match found
   */
  private async handleMatch(peerId: string): Promise<void> {
    try {
      // Stop looking for matches
      MatchingService.stopMatching();

      SessionManager.setPeerId(peerId);
      SessionManager.setStatus('connecting');

      // Create peer connection
      this.createPeerConnection();

      // Determine who creates the offer (caller vs callee)
      const sessionId = SessionManager.getSessionId()!;
      const isCaller = sessionId < peerId; // Lexicographic comparison

      if (isCaller) {
        // Create and send offer
        await this.createOffer();
      }

      console.log(`🎯 Role: ${isCaller ? 'Caller' : 'Callee'}`);
    } catch (error) {
      console.error('❌ Failed to handle match:', error);
      this.emit('error', error);
    }
  }

  /**
   * Create and send offer
   */
  private async createOffer(): Promise<void> {
    if (!this.peerConnection) {
      throw new WebRTCError(
        WebRTCErrorType.CONNECTION_FAILED,
        'No peer connection available',
      );
    }

    try {
      const offer = await this.peerConnection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });

      await this.peerConnection.setLocalDescription(offer);
      await SignalingService.sendOffer(offer);

      console.log('📤 Offer created and sent');
    } catch (error) {
      console.error('❌ Failed to create offer:', error);
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'Failed to create offer',
        error as Error,
      );
    }
  }

  /**
   * Handle received offer
   */
  private async handleOfferReceived(offer: SDPMessage): Promise<void> {
    if (!this.peerConnection) {
      this.createPeerConnection();
    }

    try {
      const remoteDesc = new RTCSessionDescription({
        type: offer.type,
        sdp: offer.sdp,
      });

      await this.peerConnection!.setRemoteDescription(remoteDesc);
      console.log('📥 Remote description set (offer)');

      // Create and send answer
      await this.createAnswer();
    } catch (error) {
      console.error('❌ Failed to handle offer:', error);
      this.emit('error', error);
    }
  }

  /**
   * Create and send answer
   */
  private async createAnswer(): Promise<void> {
    if (!this.peerConnection) {
      throw new WebRTCError(
        WebRTCErrorType.CONNECTION_FAILED,
        'No peer connection available',
      );
    }

    try {
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);
      await SignalingService.sendAnswer(answer);

      console.log('📤 Answer created and sent');
    } catch (error) {
      console.error('❌ Failed to create answer:', error);
      throw new WebRTCError(
        WebRTCErrorType.SIGNALING_ERROR,
        'Failed to create answer',
        error as Error,
      );
    }
  }

  /**
   * Handle received answer
   */
  private async handleAnswerReceived(answer: SDPMessage): Promise<void> {
    if (!this.peerConnection) {
      console.error('❌ No peer connection to set answer');
      return;
    }

    try {
      const remoteDesc = new RTCSessionDescription({
        type: answer.type,
        sdp: answer.sdp,
      });

      await this.peerConnection.setRemoteDescription(remoteDesc);
      console.log('📥 Remote description set (answer)');

      SessionManager.setStatus('connected');
    } catch (error) {
      console.error('❌ Failed to handle answer:', error);
      this.emit('error', error);
    }
  }

  /**
   * Handle received ICE candidate
   */
  private async handleICECandidateReceived(
    candidateMessage: ICECandidateMessage,
  ): Promise<void> {
    if (!this.peerConnection) {
      console.warn('⚠️  No peer connection to add ICE candidate');
      return;
    }

    try {
      const candidate = new RTCIceCandidate({
        candidate: candidateMessage.candidate,
        sdpMid: candidateMessage.sdpMid,
        sdpMLineIndex: candidateMessage.sdpMLineIndex,
      });

      await this.peerConnection.addIceCandidate(candidate);
      console.log('🧊 ICE candidate added');
    } catch (error) {
      console.error('⚠️  Failed to add ICE candidate:', error);
      // Don't throw - ICE candidates can fail without breaking connection
    }
  }

  /**
   * Handle reconnection failed
   */
  private handleReconnectionFailed(): void {
    console.log('❌ Reconnection failed, returning to queue');
    SessionManager.setStatus('disconnected');
    this.emit('reconnectionFailed');

    // Clean up and return to queue
    this.disconnect();
  }

  /**
   * Skip to next chat
   */
  async skipToNext(): Promise<void> {
    try {
      console.log('⏭️  Skipping to next chat');

      // Disconnect current connection
      await this.disconnect();

      // Reset session
      SessionManager.reset();

      // Rejoin queue
      await this.joinQueue();

      this.emit('skippedToNext');
    } catch (error) {
      console.error('❌ Failed to skip to next:', error);
      this.emit('error', error);
    }
  }

  /**
   * Disconnect from current peer
   */
  async disconnect(): Promise<void> {
    try {
      console.log('🔌 Disconnecting...');

      // Stop matching service
      MatchingService.stopMatching();

      // Close peer connection
      if (this.peerConnection) {
        this.peerConnection.close();
        this.peerConnection = null;
      }

      // Cancel any ongoing reconnection
      ConnectionHandler.cancelReconnection();

      // Clean up signaling
      await SignalingService.cleanup();

      // Clean up match data
      const sessionId = SessionManager.getSessionId();
      if (sessionId) {
        await MatchingService.cleanupMatch(sessionId);
      }

      // Update status
      SessionManager.setStatus('disconnected');

      // Clear remote stream
      this.remoteStream = null;

      console.log('✅ Disconnected');
    } catch (error) {
      console.error('⚠️  Error during disconnect:', error);
    }
  }

  /**
   * Complete cleanup (app closing)
   */
  async cleanup(): Promise<void> {
    await this.disconnect();
    MediaStreamManager.releaseStream();
    SessionManager.clear();
    ConnectionHandler.reset();
    this.removeAllListeners();
    console.log('🧹 WebRTC Manager cleaned up');
  }

  /**
   * Toggle microphone
   */
  toggleMicrophone(): boolean {
    return MediaStreamManager.toggleAudio();
  }

  /**
   * Toggle video
   */
  toggleVideo(): boolean {
    return MediaStreamManager.toggleVideo();
  }

  /**
   * Switch camera
   */
  async switchCamera(): Promise<void> {
    await MediaStreamManager.switchCamera();
  }

  /**
   * Get local stream
   */
  getLocalStream(): MediaStream | null {
    return MediaStreamManager.getLocalStream();
  }

  /**
   * Get remote stream
   */
  getRemoteStream(): MediaStream | null {
    return this.remoteStream;
  }

  /**
   * Get connection state
   */
  getConnectionState() {
    return {
      sessionId: SessionManager.getSessionId(),
      peerId: SessionManager.getPeerId(),
      status: SessionManager.getStatus(),
      connectionDuration: SessionManager.getConnectionDuration(),
      isReconnecting: ConnectionHandler.isCurrentlyReconnecting(),
      reconnectAttempts: ConnectionHandler.getReconnectAttempts(),
      isAudioEnabled: MediaStreamManager.isAudioOn(),
      isVideoEnabled: MediaStreamManager.isVideoOn(),
      isFrontCamera: MediaStreamManager.isFrontCameraActive(),
    };
  }
}

// Export singleton instance
export default new WebRTCManager();

/**
 * Matching Service
 * Simple client-side matching algorithm for connecting users
 */

import database from '@react-native-firebase/database';
import {FIREBASE_PATHS} from '../utils/constants';

class MatchingService {
  private isMatching = false;
  private matchCheckInterval: NodeJS.Timeout | null = null;

  /**
   * Start looking for matches in the queue
   * This runs on the client side - first user to find a match creates it
   */
  async startMatching(mySessionId: string): Promise<void> {
    if (this.isMatching) {
      return;
    }

    this.isMatching = true;
    console.log('🔍 Starting match search for:', mySessionId);

    // Check for matches every 2 seconds
    this.matchCheckInterval = setInterval(async () => {
      try {
        await this.findAndCreateMatch(mySessionId);
      } catch (error) {
        console.error('⚠️  Error in match search:', error);
      }
    }, 2000);

    // Also check immediately
    await this.findAndCreateMatch(mySessionId);
  }

  /**
   * Stop looking for matches
   */
  stopMatching(): void {
    if (this.matchCheckInterval) {
      clearInterval(this.matchCheckInterval);
      this.matchCheckInterval = null;
    }
    this.isMatching = false;
    console.log('🛑 Stopped match search');
  }

  /**
   * Find another user in queue and create a match
   */
  private async findAndCreateMatch(mySessionId: string): Promise<void> {
    try {
      // Get all users in queue
      const queueSnapshot = await database()
        .ref(FIREBASE_PATHS.queue)
        .orderByChild('timestamp')
        .limitToFirst(10) // Check first 10 users
        .once('value');

      const queueData = queueSnapshot.val();

      if (!queueData) {
        console.log('📭 Queue is empty');
        return;
      }

      // Find another user (not myself)
      const otherUsers = Object.keys(queueData).filter(
        sessionId => sessionId !== mySessionId,
      );

      if (otherUsers.length === 0) {
        console.log('⏳ Waiting for another user...');
        return;
      }

      // Match with the first available user
      const peerSessionId = otherUsers[0];

      // Check if either user already has a match
      const [myMatchSnapshot, peerMatchSnapshot] = await Promise.all([
        database().ref(`${FIREBASE_PATHS.matches}/${mySessionId}`).once('value'),
        database().ref(`${FIREBASE_PATHS.matches}/${peerSessionId}`).once('value'),
      ]);

      if (myMatchSnapshot.exists() || peerMatchSnapshot.exists()) {
        console.log('⚠️  One of the users already matched');
        return;
      }

      // Create match for both users
      const matchData = {
        caller: mySessionId,
        callee: peerSessionId,
        timestamp: database.ServerValue.TIMESTAMP,
      };

      // Use transaction to ensure only one match is created
      const matchRef = database().ref(`${FIREBASE_PATHS.matches}/${mySessionId}`);
      
      await matchRef.transaction(currentData => {
        if (currentData === null) {
          return matchData;
        }
        return undefined; // Abort if match already exists
      });

      // Create match for peer
      await database()
        .ref(`${FIREBASE_PATHS.matches}/${peerSessionId}`)
        .set(matchData);

      console.log('🎉 Match created:', mySessionId, '↔️', peerSessionId);

      // Stop looking for matches
      this.stopMatching();
    } catch (error) {
      console.error('❌ Error creating match:', error);
    }
  }

  /**
   * Clean up match data
   */
  async cleanupMatch(sessionId: string): Promise<void> {
    try {
      await database().ref(`${FIREBASE_PATHS.matches}/${sessionId}`).remove();
      console.log('🧹 Match cleaned up:', sessionId);
    } catch (error) {
      console.error('⚠️  Error cleaning up match:', error);
    }
  }
}

// Export singleton instance
export default new MatchingService();

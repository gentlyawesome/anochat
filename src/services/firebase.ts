/**
 * Firebase Service
 * Firebase initialization and configuration
 */

import firebase from '@react-native-firebase/app';
import database from '@react-native-firebase/database';
import analytics from '@react-native-firebase/analytics';

// Database URL for Asia-Southeast region
const DATABASE_URL = 'https://anochat-66dbe-default-rtdb.asia-southeast1.firebasedatabase.app';

// THIS LOG SHOULD APPEAR IMMEDIATELY WHEN MODULE LOADS
console.log('🚨🚨🚨 NEW FIREBASE.TS CODE LOADED! DATABASE_URL:', DATABASE_URL);

/**
 * Initialize Firebase
 * Configures database to use Asia-Southeast region
 */
export const initializeFirebase = async (): Promise<void> => {
  try {
    console.log('🔥 Initializing Firebase with database URL:', DATABASE_URL);

    // Get the default app instance
    const app = firebase.app();
    console.log('📱 Firebase app initialized:', app.name);

    // Get database instance with custom URL
    const db = database(app, DATABASE_URL);
    
    // Enable offline persistence
    await db.setPersistenceEnabled(true);

    // Enable debug logging in development
    if (__DEV__) {
      db.setLoggingEnabled(true);
    }

    // Test database connection
    const dbRef = db.ref('.info/connected');
    dbRef.on('value', snapshot => {
      if (snapshot.val() === true) {
        console.log('✅ Firebase Database connected to:', DATABASE_URL);
      } else {
        console.log('⚠️  Firebase Database disconnected');
      }
    });

    console.log('✅ Firebase initialized successfully');
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error);
    throw error;
  }
};

/**
 * Get database reference with custom URL
 * Uses Asia-Southeast region database
 */
export const getDatabase = () => {
  const app = firebase.app();
  return database(app, DATABASE_URL);
};

/**
 * Get analytics instance
 */
export const getAnalytics = () => analytics();

export default {
  initializeFirebase,
  getDatabase,
  getAnalytics,
};

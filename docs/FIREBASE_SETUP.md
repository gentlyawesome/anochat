# Firebase Setup Guide for AnoChat

This guide walks you through setting up Firebase for the AnoChat app, including Realtime Database for WebRTC signaling and Analytics for event tracking.

## Prerequisites

- Google account
- AnoChat project ready (Phase 5 complete)
- Access to [Firebase Console](https://console.firebase.google.com/)

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter project name: **"AnoChat"** (or your preferred name)
4. Click **Continue**
5. **Google Analytics**: Enable it (recommended for tracking)
   - Select or create an Analytics account
   - Accept terms and click **Create project**
6. Wait for project creation (30-60 seconds)
7. Click **Continue** when ready

## Step 2: Add iOS App

1. In Firebase Console, click the **iOS icon** (⚙️ Settings → Project settings → Your apps)
2. Click **"Add app"** → Select **iOS**
3. Fill in the registration form:
   - **iOS bundle ID**: `com.anochat` (must match Xcode project)
   - **App nickname**: `AnoChat iOS` (optional)
   - **App Store ID**: Leave blank (for now)
4. Click **Register app**
5. **Download config file**:
   - Click **Download GoogleService-Info.plist**
   - Save it to your Downloads folder
6. Click **Next** (skip SDK setup, already done)
7. Click **Next** (skip initialization code)
8. Click **Continue to console**

### Add GoogleService-Info.plist to Xcode

**Option A: Using Xcode (Recommended)**
1. Open `ios/AnoChat.xcworkspace` in Xcode (NOT .xcodeproj)
2. Right-click on `AnoChat` folder in Project Navigator
3. Select **"Add Files to AnoChat..."**
4. Navigate to your Downloads folder
5. Select `GoogleService-Info.plist`
6. **Important**: Check **"Copy items if needed"**
7. **Important**: Ensure **"AnoChat" target is checked**
8. Click **Add**

**Option B: Using Terminal**
```bash
# From project root
cp ~/Downloads/GoogleService-Info.plist ios/AnoChat/
```

Then verify in Xcode that the file appears in the AnoChat folder.

## Step 3: Add Android App

1. In Firebase Console, click **"Add app"** → Select **Android**
2. Fill in the registration form:
   - **Android package name**: `com.anochat` (must match build.gradle)
   - **App nickname**: `AnoChat Android` (optional)
   - **Debug signing certificate SHA-1**: Leave blank (optional, for later)
3. Click **Register app**
4. **Download config file**:
   - Click **Download google-services.json**
   - Save it to your Downloads folder
5. Click **Next** (skip SDK setup, already done)
6. Click **Next** (skip initialization code)
7. Click **Continue to console**

### Add google-services.json to Android Project

```bash
# From project root
cp ~/Downloads/google-services.json android/app/
```

Verify the file is in the correct location:
```bash
ls -la android/app/google-services.json
```

## Step 4: Enable Realtime Database

1. In Firebase Console, go to **Build** → **Realtime Database**
2. Click **Create Database**
3. **Database location**: Choose closest to your target users
   - `us-central1` (United States)
   - `europe-west1` (Belgium)
   - `asia-southeast1` (Singapore)
4. Click **Next**
5. **Security rules**: Start in **test mode** (for development)
   - This allows read/write access for 30 days
   - Click **Enable**

### Configure Security Rules (Important!)

After enabling, update the security rules for production:

1. Go to **Realtime Database** → **Rules** tab
2. Replace with these rules:

```json
{
  "rules": {
    "queue": {
      ".read": true,
      ".write": true,
      "$sessionId": {
        ".validate": "newData.hasChildren(['timestamp'])"
      }
    },
    "sessions": {
      "$sessionId": {
        ".read": "auth == null || $sessionId == auth.uid || data.child('peerId').val() == auth.uid",
        ".write": "auth == null || $sessionId == auth.uid || data.child('peerId').val() == auth.uid",
        "offer": {
          ".validate": "newData.hasChildren(['sdp', 'type'])"
        },
        "answer": {
          ".validate": "newData.hasChildren(['sdp', 'type'])"
        },
        "iceCandidates": {
          "$candidateId": {
            ".validate": "newData.hasChildren(['candidate', 'sdpMid', 'sdpMLineIndex'])"
          }
        }
      }
    }
  }
}
```

3. Click **Publish**

**Note**: These rules allow anonymous access for the MVP. For production, consider:
- Adding rate limiting
- Implementing Firebase Authentication
- Adding data validation
- Setting up automatic cleanup of old sessions

## Step 5: Enable Analytics (Already Enabled)

Analytics was enabled when you created the project. Verify it's active:

1. Go to **Analytics** → **Dashboard**
2. You should see "Waiting for data..." (normal for new projects)
3. Events will appear after you run the app

## Step 6: Verify Configuration

### Check iOS Configuration

```bash
# Verify file exists
ls -la ios/AnoChat/GoogleService-Info.plist

# Check content (should show your project ID)
cat ios/AnoChat/GoogleService-Info.plist | grep PROJECT_ID
```

### Check Android Configuration

```bash
# Verify file exists
ls -la android/app/google-services.json

# Check content (should show your project ID)
cat android/app/google-services.json | grep project_id
```

### Get Database URL

1. Go to **Realtime Database** in Firebase Console
2. Copy the database URL (e.g., `https://anochat-xxxxx.firebaseio.com`)
3. Update `src/services/firebase.ts` if needed (currently uses default)

## Step 7: Test Firebase Connection

### Build and Run iOS

```bash
# Clean build (recommended after adding Firebase config)
cd ios
rm -rf build Pods Podfile.lock
pod install
cd ..

# Run on iOS simulator
npm run ios
# or
yarn ios
```

### Build and Run Android

```bash
# Clean build (recommended after adding Firebase config)
cd android
./gradlew clean
cd ..

# Run on Android emulator
npm run android
# or
yarn android
```

### Verify Connection

1. App should launch without Firebase errors
2. Check logs for "Firebase initialized successfully"
3. Go to Firebase Console → Realtime Database
4. You should see data appear under `/queue` when app joins queue
5. Go to Analytics → Events → View all events
6. You should see `app_launch` event

## Troubleshooting

### iOS: "GoogleService-Info.plist not found"

**Solution**:
1. Open `ios/AnoChat.xcworkspace` in Xcode
2. Verify `GoogleService-Info.plist` is in the AnoChat folder
3. Select the file → File Inspector → Target Membership → Check "AnoChat"
4. Clean build: Product → Clean Build Folder (Cmd+Shift+K)
5. Rebuild

### Android: "google-services.json not found"

**Solution**:
```bash
# Verify file location
ls -la android/app/google-services.json

# If missing, copy again
cp ~/Downloads/google-services.json android/app/

# Clean and rebuild
cd android
./gradlew clean
cd ..
npm run android
```

### "Default Firebase app has not been initialized"

**Solution**:
1. Verify config files are in correct locations
2. Check that bundle ID (iOS) and package name (Android) match Firebase Console
3. Rebuild the app completely
4. Check `src/services/firebase.ts` for initialization errors

### Realtime Database: "Permission denied"

**Solution**:
1. Go to Firebase Console → Realtime Database → Rules
2. Verify rules allow anonymous access (see Step 4)
3. Click **Publish** to apply rules
4. Wait 30 seconds for rules to propagate

### Analytics Events Not Appearing

**Solution**:
1. Analytics can take 24-48 hours to show data initially
2. Use **DebugView** for real-time testing:
   - iOS: `adb shell setprop debug.firebase.analytics.app com.anochat`
   - Android: `adb shell setprop debug.firebase.analytics.app com.anochat`
3. Go to Analytics → DebugView to see events in real-time

## Security Considerations

### For Production

1. **Update Security Rules**:
   - Implement proper authentication
   - Add rate limiting
   - Validate data structure
   - Set up automatic cleanup

2. **Enable App Check** (Recommended):
   - Protects against abuse
   - Go to Build → App Check
   - Register your apps
   - Update security rules to require App Check

3. **Monitor Usage**:
   - Set up billing alerts
   - Monitor Realtime Database usage
   - Track Analytics quotas

4. **Data Privacy**:
   - Update Privacy Policy
   - Implement data retention policies
   - Add user consent for Analytics

## Database Structure

AnoChat uses this structure in Realtime Database:

```
/
├── queue/
│   └── {sessionId}/
│       └── timestamp: number
│
└── sessions/
    └── {sessionId}/
        ├── peerId: string
        ├── offer: { sdp: string, type: string }
        ├── answer: { sdp: string, type: string }
        └── iceCandidates/
            └── {candidateId}/
                ├── candidate: string
                ├── sdpMid: string
                └── sdpMLineIndex: number
```

## Analytics Events

AnoChat tracks these events:

- `app_launch` - App started
- `connection_attempt` - User joined queue
- `connection_success` - WebRTC connection established
- `connection_failure` - Connection failed
- `skip_action` - User skipped to next person
- `reconnect_attempt` - Reconnection started
- `reconnect_success` - Reconnection succeeded
- `permission_denied` - Camera/mic permission denied
- `error` - General error occurred

## Next Steps

After Firebase is configured:

1. ✅ Test app on iOS and Android devices
2. ✅ Verify Realtime Database shows queue/session data
3. ✅ Check Analytics events in DebugView
4. ✅ Configure TURN server (see TURN_SETUP.md)
5. ✅ Proceed to Phase 6: QA Testing

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Realtime Database Guide](https://firebase.google.com/docs/database)
- [Firebase Analytics](https://firebase.google.com/docs/analytics)
- [React Native Firebase](https://rnfirebase.io/)

---

**Last Updated**: March 18, 2026
**AnoChat Version**: 1.0.0
**Firebase SDK**: 23.8.8

# AnoChat

Anonymous 1-on-1 video chat application built with React Native, Firebase, and WebRTC.

## Architecture

AnoChat uses a peer-to-peer architecture with Firebase for signaling:

- **Client**: React Native app (iOS) with WebRTC
- **Signaling**: Firebase Realtime Database
- **Video/Audio**: WebRTC peer-to-peer connections
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation

## Features

- 🎭 Anonymous 1-on-1 video chat (Omegle-style)
- 📹 Real-time video/audio via WebRTC
- ⚡ Instant matching with available users
- 🔄 Automatic reconnection with exponential backoff
- ⏭️ Skip to next chat partner
- 🎤 Mute/unmute microphone
- 📷 Toggle video on/off
- 🔄 Switch between front/back camera

## Project Structure

```
anochat/
├── src/
│   ├── webrtc/              # WebRTC module (6 files)
│   │   ├── types.ts
│   │   ├── SessionManager.ts
│   │   ├── MediaStreamManager.ts
│   │   ├── SignalingService.ts
│   │   ├── ConnectionHandler.ts
│   │   ├── WebRTCManager.ts
│   │   └── index.ts
│   ├── store/               # Redux state (4 slices + middleware)
│   ├── screens/             # App screens (Splash, Waiting, VideoChat)
│   ├── services/            # Firebase & Analytics
│   ├── utils/               # Constants, Logger, Permissions
│   ├── navigation/          # React Navigation setup
│   └── components/          # Reusable UI components
├── ios/                     # iOS native code
├── android/                 # Android native code (not configured)
└── memory-bank/            # Project documentation
```

## Getting Started

### Prerequisites

- Node.js >= 22.11.0
- React Native development environment set up
- iOS: Xcode and CocoaPods
- Firebase project with Realtime Database enabled

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd anochat
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install iOS dependencies**
   ```bash
   cd ios && pod install && cd ..
   ```

### Firebase Setup

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create new project or use existing: `anochat-66dbe`

2. **Enable Realtime Database**
   - Go to Build → Realtime Database
   - Click "Create Database"
   - Choose location: `asia-southeast1` (or closest to your users)
   - Start in **test mode**

3. **Add iOS App** (if not already done)
   - Bundle ID: `org.reactjs.native.example.AnoChat`
   - Download `GoogleService-Info.plist`
   - Place in `ios/AnoChat/` directory

4. **Enable Analytics** (optional)
   - Go to Build → Analytics
   - Enable if not already enabled

### Running the App

```bash
# Start Metro Bundler
npm start

# In another terminal, run iOS app
npm run ios
```

## Development

### Current Status

✅ **Implemented:**
- Complete WebRTC module with all managers
- Redux state management with middleware
- All screens (Splash, Waiting, VideoChat)
- Firebase and Analytics services
- iOS permissions handling
- Navigation setup

⚠️ **Not Yet Implemented:**
- Matching logic (users can join queue but won't match)
- TURN server credentials (only STUN configured)
- Error screens
- Full testing on physical devices

### Next Steps

1. **Enable Firebase Realtime Database** in Firebase Console
2. **Implement matching logic** (see IMPLEMENTATION_STATUS.md)
3. **Test on physical iOS device** (simulator has limited camera support)
4. **Add TURN credentials** for production (optional for testing)

### Testing

**iOS Simulator:**
- Limited camera support
- Can test UI and navigation
- Cannot test full video functionality

**Physical Device:**
- Full camera/microphone support
- Requires two devices for peer-to-peer testing
- Recommended for real testing

## Tech Stack

### Client
- React Native 0.84.1 (New Architecture)
- TypeScript
- Redux Toolkit
- React Navigation
- react-native-webrtc (124.0.7)
- react-native-permissions (5.5.1)

### Backend
- Firebase Realtime Database (signaling)
- Firebase Analytics (event tracking)

### WebRTC
- STUN Servers: Google public (stun.l.google.com)
- TURN Servers: Metered.ca (not configured yet)
- Peer-to-peer connections

## Architecture

```
┌─────────────────┐         Firebase RTDB        ┌─────────────────┐
│   iOS App A     │ ←────────────────────────→  │   iOS App B     │
│  (User 1)       │      Signaling (SDP/ICE)     │  (User 2)       │
└────────┬────────┘                              └────────┬────────┘
         │                                                │
         │              WebRTC P2P Connection             │
         │ ═══════════════════════════════════════════════│
         │         Video/Audio (STUN/TURN)                │
         │ ═══════════════════════════════════════════════│
```

## Troubleshooting

### Firebase connection errors
- Ensure Realtime Database is enabled in Firebase Console
- Check GoogleService-Info.plist is in `ios/AnoChat/`
- Verify bundle ID matches Firebase project

### Permission errors
- Check Info.plist has NSCameraUsageDescription and NSMicrophoneUsageDescription
- Test on physical device (simulator has limited permissions)

### Build errors
- Clean and reinstall pods:
  ```bash
  cd ios && rm -rf Pods Podfile.lock build && pod install && cd ..
  ```
- Clean Xcode build folder: Cmd+Shift+K in Xcode

## Documentation

- `IMPLEMENTATION_STATUS.md` - Current implementation status and next steps
- `PHASE_1_COMPLETE.md` - Phase 1 completion summary
- `memory-bank/` - Detailed architecture and product specs
- `FIREBASE_SETUP.md` - Firebase configuration guide
- `TURN_SETUP.md` - TURN server setup guide

## Learn More

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [WebRTC Documentation](https://webrtc.org/getting-started/overview)
- [react-native-webrtc](https://github.com/react-native-webrtc/react-native-webrtc)

## License

MIT

# AnoChat Testing Guide

## Testing the Matching Feature

Since AnoChat is a 1-on-1 anonymous chat app, you need **two devices/simulators** to test the matching functionality.

## Quick Start: Two Simulators

### Step 1: Start Metro Bundler
```bash
npx react-native start
```
Keep this terminal running.

### Step 2: Launch First Simulator (in new terminal)
```bash
npx react-native run-ios --simulator="iPhone 15"
```

### Step 3: Launch Second Simulator (in another new terminal)
```bash
npx react-native run-ios --simulator="iPhone 17 Pro"
```

### Step 4: Test Matching
1. **Simulator 1**: Click "Start Chatting" → Goes to waiting screen
2. **Simulator 2**: Click "Start Chatting" → **Both navigate to Chat screen!**
3. **Simulator 1**: Type a message → Appears on Simulator 2
4. **Simulator 2**: Type a message → Appears on Simulator 1

## Available Simulators

You can use any of these simulators:
- iPhone 15
- iPhone 16e
- iPhone 17
- iPhone 17 Pro
- iPhone 17 Pro Max
- iPhone Air
- iPad (A16)
- iPad Air 11-inch (M3)
- iPad Air 13-inch (M3)
- iPad Pro 11-inch (M5)
- iPad Pro 13-inch (M5)
- iPad mini (A17 Pro)

## Testing Scenarios

### Scenario 1: Successful Match
1. Device A clicks "Start Chatting"
2. Device B clicks "Start Chatting"
3. ✅ Both devices navigate to Chat screen
4. ✅ Messages sync in real-time

### Scenario 2: Waiting Alone
1. Device A clicks "Start Chatting"
2. No other device joins
3. ✅ Device A stays on waiting screen
4. ✅ Can click "Cancel" to go back

### Scenario 3: Disconnect and Next
1. Two devices matched and chatting
2. Device A clicks "Next"
3. ✅ Device A goes back to waiting screen
4. ✅ Device B sees "Stranger disconnected"
5. ✅ Device B can click "Next" to find new partner

### Scenario 4: Typing Indicator
1. Two devices matched and chatting
2. Device A starts typing
3. ✅ Device B sees "Stranger is typing..."
4. Device A stops typing
5. ✅ Typing indicator disappears on Device B

## Firebase Database Structure

While testing, you can monitor Firebase Realtime Database:
https://console.firebase.google.com/project/anochat-66dbe/database

### Queue Structure
```
/queue
  /{sessionId}: {
    status: 'waiting',
    timestamp: 1234567890
  }
```

### Matches Structure
```
/matches
  /{sessionId}: {
    matchId: 'uuid-v4',
    peerId: 'other-session-id',
    timestamp: 1234567890
  }
```

### Chat Structure
```
/chats
  /{matchId}
    /messages
      /{messageId}: {
        id: 'message-id',
        text: 'Hello!',
        sender: 'session-id',
        timestamp: 1234567890
      }
    /typing
      /{sessionId}: true/false
    /status: 'active' | 'disconnected'
```

## Troubleshooting

### Issue: Simulators won't match
**Solution**: Make sure both simulators are running and connected to Firebase. Check Metro bundler logs for errors.

### Issue: Messages not appearing
**Solution**: Check Firebase Realtime Database rules. Ensure read/write permissions are set correctly.

### Issue: App crashes on "Start Chatting"
**Solution**: Check that Firebase is initialized. Look for "Firebase initialized" log in Metro bundler.

### Issue: Typing indicator not working
**Solution**: This is a known limitation - typing indicators may have slight delays due to Firebase sync.

## Production Considerations

For production deployment, consider:

1. **Firebase Security Rules**: Currently set to allow all reads/writes. Restrict in production.
2. **Cloud Functions**: Move matching logic to Firebase Cloud Functions for better reliability.
3. **Rate Limiting**: Prevent spam and abuse with rate limits.
4. **Profanity Filter**: Add content moderation for messages.
5. **Report System**: Allow users to report inappropriate behavior.
6. **Analytics**: Track user engagement and matching success rates.

## Next Steps

- [ ] Test on physical devices
- [ ] Add Android support (google-services.json)
- [ ] Implement Firebase Security Rules
- [ ] Add Cloud Function for matching
- [ ] Add message moderation
- [ ] Add user reporting system
- [ ] Add analytics tracking

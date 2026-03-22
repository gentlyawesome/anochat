# AnoChat Quick Start Guide

## Current Status ✅

- **WebSocket Server**: Running on `http://localhost:3001`
- **TEST_MODE**: Enabled (auto-matches with bot after 2 seconds)
- **iOS App**: Ready to test

## How to Test Right Now

### The app is already running on your simulator!

Simply **reload the app** to connect to the server:

1. **In the iOS Simulator**, press `Cmd + R` to reload
2. Or shake the device and tap "Reload"

### What Should Happen

1. **Splash Screen** → App connects to WebSocket server (you should see "Connected" in logs)
2. **Waiting Screen** → Tap "Start Chat" button
3. **Auto-Match** → After 2 seconds, you'll be matched with the test bot
4. **Chat Screen** → 
   - Bot sends: "Hello! I'm a test bot. Send me a message!"
   - Type any message and send
   - Bot responds: "You said: [your message]"
5. **Next Button** → Tap to skip and match with bot again

## Server Management

### Check Server Status
```bash
curl http://localhost:3001/health
```

### View Server Stats
```bash
curl http://localhost:3001/stats
```

### Restart Server (if needed)
```bash
# Kill existing server
pkill -f "node.*server/index.js"

# Start new server
cd server && npm start
```

## Troubleshooting

### "Connection error" in app logs
- **Check**: Is server running? `curl http://localhost:3001/health`
- **Fix**: Restart server with `cd server && npm start`

### App won't reload
- **Fix**: Stop the app completely and run `npm run ios` again

### Server port already in use
```bash
# Find and kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Start server again
cd server && npm start
```

## What Changed

### Fixed Issues
1. ✅ Server was not running → Started server in background
2. ✅ iOS blocking WebSocket → Updated Info.plist to allow arbitrary loads
3. ✅ Connection timeout → Added polling fallback and 10s timeout

### Files Modified
- `ios/AnoChat/Info.plist` - Enabled `NSAllowsArbitraryLoads`
- `src/services/socketService.ts` - Added polling transport and timeout

## Next Steps

Once you verify the chat works:

1. **Test the flow**: Start chat → Send messages → Next chat
2. **Check server logs**: Watch the terminal for connection/message logs
3. **Disable TEST_MODE** (when ready for production):
   ```bash
   # Edit server/.env
   TEST_MODE=false
   ```

## Architecture

```
┌─────────────────┐         WebSocket          ┌─────────────────┐
│   iOS App       │ ←─────────────────────────→ │  Node.js Server │
│  (Simulator)    │    http://localhost:3001    │   (Port 3001)   │
└─────────────────┘                             └─────────────────┘
        │                                               │
        │                                               │
        ├─ Socket.io Client                           ├─ Socket.io Server
        ├─ Redux Store                                ├─ Matching Queue
        └─ React Navigation                           └─ Chat Rooms
```

## Server Logs to Watch For

When you reload the app, you should see:
```
✅ User connected: [socket-id]
📝 [socket-id] joining queue
⏳ [socket-id] waiting in queue (1 users)
🤖 Test mode: Matched [socket-id] with BOT
💬 [socket-id] → BOT: Hello
```

---

**Ready to test!** Just reload the app in your simulator (Cmd + R) and start chatting! 🎉

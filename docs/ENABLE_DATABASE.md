# Enable Firebase Realtime Database - Quick Guide

## Your Firebase Project
- **Project ID**: `anochat-66dbe`
- **Console URL**: https://console.firebase.google.com/project/anochat-66dbe

## Steps to Enable Realtime Database

### 1. Open Firebase Console
Go to: https://console.firebase.google.com/project/anochat-66dbe/database

### 2. Create Database
1. Click **"Create Database"** button
2. **Choose location**: Select `asia-southeast1` (Singapore) - closest to Philippines
3. Click **Next**

### 3. Set Security Rules
1. Select **"Start in test mode"** (allows read/write for 30 days)
2. Click **Enable**
3. Wait 10-20 seconds for database creation

### 4. Verify Database is Ready
You should see:
- Database URL: `https://anochat-66dbe-default-rtdb.asia-southeast1.firebasedatabase.app/`
- Empty database with message "No data available"
- Rules tab showing test mode rules

### 5. Update Security Rules (Optional - For Production)
Go to **Rules** tab and replace with:

```json
{
  "rules": {
    "queue": {
      ".read": true,
      ".write": true,
      ".indexOn": ["timestamp"]
    },
    "matches": {
      ".read": true,
      ".write": true
    },
    "sessions": {
      "$sessionId": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

Click **Publish** to apply.

## Test the Database

After enabling:
1. Restart your app (close and reopen)
2. Click "Start Video Chat"
3. Check Firebase Console → Realtime Database
4. You should see data appear under `/queue/`

## Troubleshooting

### "Permission denied" error
- Make sure you clicked **Enable** after selecting test mode
- Wait 30 seconds for rules to propagate
- Refresh the Firebase Console

### Database not showing data
- Check that the database URL matches in Firebase Console
- Verify you're looking at the correct project (anochat-66dbe)
- Check app logs for Firebase errors

---

**Next**: After enabling the database, the matching algorithm will automatically connect two users who join the queue.

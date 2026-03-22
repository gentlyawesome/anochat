# TURN Server Setup Guide for AnoChat

This guide explains how to configure TURN servers for AnoChat to enable WebRTC connections when users are behind restrictive NATs or firewalls.

## What is a TURN Server?

**TURN (Traversal Using Relays around NAT)** servers relay media traffic when direct peer-to-peer connections fail. While STUN servers help discover public IP addresses, TURN servers actually relay the video/audio data.

### When Do You Need TURN?

- **Development/Testing**: Optional - STUN servers (free, already configured) work for most local testing
- **Production**: **Required** - ~10-20% of users will need TURN due to restrictive networks

## Quick Start (Development)

For local testing, AnoChat is pre-configured with Google's free STUN servers. This works for most development scenarios:

```typescript
// Already configured in src/utils/constants.ts
STUN_SERVERS: [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
]
```

**You can skip TURN setup for initial testing** and proceed directly to running the app.

## Production Setup (Required)

For production, you need a TURN server provider. We recommend **Metered.ca** (free tier available).

### Option 1: Metered.ca (Recommended)

#### Step 1: Sign Up

1. Go to [Metered.ca](https://www.metered.ca/)
2. Click **"Get Started Free"**
3. Sign up with email or Google account
4. Verify your email

#### Step 2: Create Application

1. Log in to Metered Dashboard
2. Click **"Create New Application"**
3. Enter application name: **"AnoChat"**
4. Click **Create**

#### Step 3: Get Credentials

1. In your application dashboard, find **"TURN Server Credentials"**
2. You'll see:
   - **TURN Server URLs** (e.g., `turn:a.relay.metered.ca:80`)
   - **Username** (e.g., `abc123def456`)
   - **Credential** (e.g., `xyz789uvw012`)

#### Step 4: Update AnoChat Configuration

Open `src/utils/constants.ts` and update the TURN configuration:

```typescript
export const TURN_CONFIG = {
  urls: [
    'turn:a.relay.metered.ca:80',
    'turn:a.relay.metered.ca:80?transport=tcp',
    'turn:a.relay.metered.ca:443',
    'turn:a.relay.metered.ca:443?transport=tcp',
  ],
  username: 'YOUR_METERED_USERNAME', // Replace with your username
  credential: 'YOUR_METERED_CREDENTIAL', // Replace with your credential
};
```

**Example**:
```typescript
export const TURN_CONFIG = {
  urls: [
    'turn:a.relay.metered.ca:80',
    'turn:a.relay.metered.ca:80?transport=tcp',
    'turn:a.relay.metered.ca:443',
    'turn:a.relay.metered.ca:443?transport=tcp',
  ],
  username: 'abc123def456',
  credential: 'xyz789uvw012',
};
```

#### Step 5: Rebuild App

```bash
# iOS
npm run ios

# Android
npm run android
```

#### Metered.ca Free Tier Limits

- **50 GB/month** of TURN traffic
- **Unlimited** STUN requests
- **No credit card** required
- **Automatic scaling** to paid tier if needed

### Option 2: Twilio TURN (Alternative)

#### Step 1: Sign Up

1. Go to [Twilio](https://www.twilio.com/)
2. Sign up for free account
3. Verify phone number

#### Step 2: Get Network Traversal Service

1. Go to **Console** → **Programmable Video** → **Settings** → **Network Traversal Service**
2. Enable the service
3. Note your **Account SID** and **Auth Token**

#### Step 3: Generate Credentials

Twilio uses temporary credentials. You'll need a backend to generate them:

```javascript
// Backend endpoint (Node.js example)
const twilio = require('twilio');

app.get('/turn-credentials', (req, res) => {
  const accountSid = 'YOUR_ACCOUNT_SID';
  const authToken = 'YOUR_AUTH_TOKEN';
  const client = twilio(accountSid, authToken);

  client.tokens.create().then(token => {
    res.json(token);
  });
});
```

**Note**: Twilio requires a backend server, making it more complex than Metered.ca for this use case.

### Option 3: Self-Hosted TURN (Advanced)

For full control, you can host your own TURN server using **coturn**.

#### Requirements

- Linux server (Ubuntu 20.04+ recommended)
- Public IP address
- Open ports: 3478 (UDP/TCP), 49152-65535 (UDP)

#### Quick Setup

```bash
# Install coturn
sudo apt update
sudo apt install coturn

# Enable coturn
sudo systemctl enable coturn

# Configure
sudo nano /etc/turnserver.conf
```

**Basic Configuration** (`/etc/turnserver.conf`):

```conf
# TURN server name
realm=turn.yourdomain.com
server-name=turn.yourdomain.com

# Listening IP
listening-ip=0.0.0.0

# External IP (your server's public IP)
external-ip=YOUR_SERVER_PUBLIC_IP

# Ports
listening-port=3478
tls-listening-port=5349

# Authentication
lt-cred-mech
user=anochat:YOUR_SECRET_PASSWORD

# Relay IP
relay-ip=YOUR_SERVER_PUBLIC_IP

# Logging
log-file=/var/log/turnserver.log
verbose
```

**Start Server**:

```bash
sudo systemctl start coturn
sudo systemctl status coturn
```

**Update AnoChat**:

```typescript
export const TURN_CONFIG = {
  urls: [
    'turn:turn.yourdomain.com:3478',
    'turn:turn.yourdomain.com:3478?transport=tcp',
  ],
  username: 'anochat',
  credential: 'YOUR_SECRET_PASSWORD',
};
```

## Testing TURN Configuration

### Method 1: Browser Test

1. Go to [Trickle ICE](https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/)
2. Add your TURN server configuration
3. Click **"Gather candidates"**
4. Look for candidates with `typ relay` - these indicate TURN is working

### Method 2: App Logs

1. Run AnoChat in development mode
2. Check logs for ICE candidates:

```bash
# iOS
npm run ios

# Android
npm run android
```

3. Look for log entries like:
```
[WebRTC] ICE candidate: candidate:... typ relay raddr ... rport ...
```

### Method 3: Network Simulation

Test TURN by blocking direct connections:

1. Use a VPN or restrictive network
2. Run AnoChat
3. Verify video call still connects (using TURN relay)

## Configuration Best Practices

### 1. Multiple TURN Servers

For redundancy, configure multiple TURN servers:

```typescript
export const TURN_CONFIG = {
  urls: [
    'turn:a.relay.metered.ca:80',
    'turn:a.relay.metered.ca:443',
    'turn:b.relay.metered.ca:80', // Backup server
    'turn:b.relay.metered.ca:443',
  ],
  username: 'YOUR_USERNAME',
  credential: 'YOUR_CREDENTIAL',
};
```

### 2. Protocol Fallbacks

Include both UDP and TCP transports:

```typescript
urls: [
  'turn:server:80',              // UDP (default, faster)
  'turn:server:80?transport=tcp', // TCP (more reliable)
  'turn:server:443',             // UDP on HTTPS port
  'turn:server:443?transport=tcp', // TCP on HTTPS port (most compatible)
]
```

### 3. Environment Variables

For security, use environment variables:

```typescript
// src/utils/constants.ts
export const TURN_CONFIG = {
  urls: [
    'turn:a.relay.metered.ca:80',
    'turn:a.relay.metered.ca:80?transport=tcp',
    'turn:a.relay.metered.ca:443',
    'turn:a.relay.metered.ca:443?transport=tcp',
  ],
  username: process.env.TURN_USERNAME || '',
  credential: process.env.TURN_CREDENTIAL || '',
};
```

Then use `.env` file (add to `.gitignore`):

```bash
# .env
TURN_USERNAME=abc123def456
TURN_CREDENTIAL=xyz789uvw012
```

### 4. Dynamic Credentials

For production, implement dynamic TURN credential generation:

```typescript
// Backend API endpoint
GET /api/turn-credentials

Response:
{
  "urls": ["turn:server:443"],
  "username": "temporary_user_12345",
  "credential": "temporary_pass_67890",
  "ttl": 86400
}
```

Update `src/webrtc/WebRTCManager.ts` to fetch credentials before creating peer connection.

## Cost Estimation

### Metered.ca Pricing

- **Free Tier**: 50 GB/month
- **Starter**: $29/month for 500 GB
- **Growth**: $99/month for 2 TB

### Bandwidth Calculation

Average video call (720p, 30fps):
- **Bitrate**: ~1.5 Mbps (video) + 50 Kbps (audio) = ~1.55 Mbps
- **Per minute**: ~11.6 MB
- **Per hour**: ~700 MB

**Example**: 1000 users, 10% need TURN, 5 min average call:
- TURN users: 100
- Data per user: 11.6 MB × 5 = 58 MB
- Total: 100 × 58 MB = 5.8 GB/month

**Free tier covers ~860 such users per month.**

### Self-Hosted Costs

- **Server**: $5-20/month (DigitalOcean, AWS, etc.)
- **Bandwidth**: Usually included (1-5 TB/month)
- **Maintenance**: Your time

## Troubleshooting

### TURN Not Working

**Symptoms**:
- Connections fail on restrictive networks
- No `typ relay` candidates in logs

**Solutions**:
1. Verify credentials are correct
2. Check TURN server is reachable:
   ```bash
   nc -zv a.relay.metered.ca 80
   nc -zv a.relay.metered.ca 443
   ```
3. Test with Trickle ICE tool
4. Check firewall allows outbound connections to TURN ports

### High Latency

**Symptoms**:
- Video/audio delay
- Choppy playback

**Solutions**:
1. Choose TURN server geographically close to users
2. Use UDP transport (faster than TCP)
3. Consider multiple regional TURN servers
4. Optimize video bitrate in `src/utils/constants.ts`

### Excessive Bandwidth Usage

**Symptoms**:
- High TURN costs
- Quota exceeded

**Solutions**:
1. Verify STUN is working (most connections should be direct)
2. Reduce video quality for TURN connections
3. Implement connection quality monitoring
4. Add usage analytics to track TURN vs direct connections

## Monitoring

### Track TURN Usage

Add analytics to monitor TURN relay usage:

```typescript
// In src/webrtc/ConnectionHandler.ts
private handleICECandidate(candidate: RTCIceCandidate) {
  if (candidate.candidate.includes('typ relay')) {
    logCustomEvent('turn_relay_used', {
      server: this.extractServerFromCandidate(candidate),
    });
  }
}
```

### Metered.ca Dashboard

Monitor usage in Metered dashboard:
- Real-time bandwidth usage
- Geographic distribution
- Peak usage times
- Cost projections

## Security Considerations

### 1. Credential Rotation

Rotate TURN credentials regularly:
- Monthly for production
- After any security incident
- When team members leave

### 2. Rate Limiting

Implement rate limiting to prevent abuse:
- Limit connections per IP
- Limit bandwidth per user
- Monitor for unusual patterns

### 3. Access Control

Restrict TURN access:
- Use time-limited credentials
- Implement IP whitelisting (if applicable)
- Monitor for unauthorized usage

## Next Steps

1. ✅ Choose TURN provider (Metered.ca recommended)
2. ✅ Sign up and get credentials
3. ✅ Update `src/utils/constants.ts`
4. ✅ Test with Trickle ICE
5. ✅ Test in app on restrictive network
6. ✅ Monitor usage and costs
7. ✅ Implement dynamic credentials (production)

## Resources

- [Metered.ca Documentation](https://www.metered.ca/docs)
- [WebRTC TURN Guide](https://webrtc.org/getting-started/turn-server)
- [coturn Documentation](https://github.com/coturn/coturn)
- [Trickle ICE Test Tool](https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/)

---

**Last Updated**: March 18, 2026
**AnoChat Version**: 1.0.0
**Recommended Provider**: Metered.ca

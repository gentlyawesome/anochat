# Node.js Upgrade Instructions for AnoChat

## Current Issue
- **Current Node.js version**: 20.19.4
- **Required Node.js version**: >= 22.11.0
- **Error**: `The engine "node" is incompatible with this module`

---

## Solution: Upgrade to Node.js 22+

### Option 1: Using NVM (Recommended)

```bash
# Install Node.js 22 (latest LTS)
nvm install 22

# Use Node.js 22 for this project
nvm use 22

# Set Node.js 22 as default
nvm alias default 22

# Verify installation
node --version  # Should show v22.x.x
```

### Option 2: Using Homebrew

```bash
# Upgrade Node.js via Homebrew
brew upgrade node

# Verify installation
node --version  # Should show v22.x.x or v23.x.x
```

### Option 3: Download from nodejs.org

1. Visit: https://nodejs.org/
2. Download Node.js 22.x LTS
3. Run the installer
4. Restart your terminal
5. Verify: `node --version`

---

## After Upgrading Node.js

### 1. Install Dependencies

```bash
cd /Users/arcangeloibalio/Dev/anochat

# Install npm packages
yarn install
# or
npm install
```

### 2. Install iOS Dependencies (CocoaPods)

```bash
cd ios
bundle install
bundle exec pod install
cd ..
```

### 3. Run the App

```bash
# iOS
npm run debug
# or
npm run ios

# Android
npm run android
```

---

## Troubleshooting

### If you get "command not found: nvm"

Install NVM first:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal, then:
nvm install 22
nvm use 22
```

### If Yarn still shows errors

Clear cache and reinstall:
```bash
yarn cache clean
rm -rf node_modules
yarn install
```

### If iOS build fails

```bash
cd ios
rm -rf Pods Podfile.lock
bundle exec pod install --repo-update
cd ..
```

---

## Quick Start After Node.js Upgrade

```bash
# 1. Verify Node.js version
node --version  # Must be >= 22.11.0

# 2. Install dependencies
yarn install

# 3. Install iOS pods
cd ios && bundle exec pod install && cd ..

# 4. Run the app
npm run debug  # iOS
# or
npm run android  # Android
```

---

**Next Steps After Running**: Continue with Phase 4 (WebRTC implementation)

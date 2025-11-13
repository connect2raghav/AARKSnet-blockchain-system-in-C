# Sigillum - Blockchain Certificate Authenticator

A web-based certificate authenticator that uses the AARKSnet blockchain library to issue and verify certificates.

## Features
- **Issue Certificate**: Add student, course, and certificate number to blockchain
- **Generate QR Code**: Automatically creates QR code for each certificate
- **Verify Certificate**: Check certificate authenticity against the blockchain

## Quick Start

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Build AARKSnet Library
```bash
cd ../blockchain-project/lib
build_lib.bat
```

### Step 3: Build Bridge
```bash
cd ../../Sigillum/bridge
.\build.bat
```

### Step 4: Run Server
```bash
cd ..
npm start
```

Open browser: `http://localhost:3001`

## How It Works

1. **Issue Certificate**: Enter details → Added to pending pool → QR code generated
2. **Mine Block**: Click "Mine Pending Block" to add certificates to blockchain
3. **Verify**: Scan QR code or enter details → Backend checks blockchain → Shows VALID/NOT FOUND

## Port Forwarding (Share with Others)

Use ngrok:
```bash
ngrok http 3000
```

Share the ngrok URL (e.g., `https://abc123.ngrok.io`)


# AARKSnet Blockchain Project - Complete Summary

## Project Structure

```
Blockchain technology -Fods/
├── blockchain-project/          # AARKSnet Blockchain Library
│   ├── lib/
│   │   ├── build/
│   │   │   └── libAARKSnet.a   # Static library (built)
│   │   ├── build_lib.bat       # Build script for library
│   │   ├── include/
│   │   │   └── blockchain.h    # Public API header
│   │   └── src/                # Source code
│   │       ├── core/           # Block & Blockchain
│   │       ├── crypto/          # Hash algorithms
│   │       ├── consensus/      # Proof of Work
│   │       └── utils/           # Utilities
│   └── app/                    # CLI application
│
└── Sigillum/                   # Web-based Certificate Authenticator
    ├── bridge/
    │   ├── blockchain_bridge.c # C bridge to blockchain library
    │   ├── blockchain_bridge.exe # Bridge executable (built)
    │   └── build.bat           # Build script for bridge
    ├── public/                 # Frontend
    │   ├── index.html          # Web interface
    │   ├── style.css           # Styling
    │   └── script.js           # Frontend logic
    ├── server.js               # Node.js backend server
    └── package.json            # Node.js dependencies
```

## What Each Part Does

### 1. blockchain-project (AARKSnet Library)
- **Purpose**: Core blockchain library in C
- **Components**:
  - `core/`: Block structure and blockchain management
  - `crypto/`: Hash algorithms (DJB2, SDBM, FNV1a-64, MIX)
  - `consensus/`: Proof of Work mining
  - `utils/`: Helper functions
- **Output**: `libAARKSnet.a` static library

### 2. Sigillum (Web Application)
- **Purpose**: Web-based certificate authenticator
- **Components**:
  - **Frontend** (`public/`): HTML/CSS/JS web interface
  - **Backend** (`server.js`): Node.js Express server
  - **Bridge** (`bridge/`): C executable that connects web app to blockchain library
- **Features**:
  - Issue certificates (add to blockchain)
  - Generate QR codes
  - Verify certificates against blockchain

## How It Works Together

1. **User adds certificate** → Frontend sends data to Node.js server
2. **Server** → Calls `blockchain_bridge.exe` with "add" command
3. **Bridge** → Uses `libAARKSnet.a` library to add data to blockchain
4. **QR Code** → Generated and displayed to user
5. **Verification** → User scans QR → Server calls bridge → Bridge checks blockchain

## Build Process

1. Build library: `blockchain-project/lib/build_lib.bat` → Creates `libAARKSnet.a`
2. Build bridge: `Sigillum/bridge/build.bat` → Creates `blockchain_bridge.exe`
3. Run server: `npm start` in `Sigillum/` folder

## Key Technologies

- **C**: Blockchain library and bridge
- **Node.js/Express**: Web server
- **HTML/CSS/JavaScript**: Frontend
- **QR Code**: Certificate verification


# NOTE: PROJECT_SUMMARY.md

This file has been replaced by the top-level `README.md` (see `README.md` in the repository root). The canonical documentation for the project now lives in:

- `README.md` (root) — Overview of both AARKSnet and Sigillum and build/run instructions.
- `blockchain-project/README.md` — Details for the AARKSnet C library.
- `Sigillum/README.md` — Details for the Sigillum web app and bridge.

You can safely delete this file; it remains for backward compatibility.


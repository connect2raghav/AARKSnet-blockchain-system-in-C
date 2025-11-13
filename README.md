AARKSnet + Sigillum

This repository contains two related projects demonstrating a simple C-based blockchain and a Node.js web UI that uses it:

- `blockchain-project/` — AARKSnet: a small blockchain library written in C (blocks, PoW, hashing, utilities).
- `Sigillum/` — A web application (Node.js + frontend) that issues certificates, generates QR codes, and verifies them against the AARKSnet blockchain using a small native bridge.

Quick overview
--------------
- Add a certificate in the Sigillum UI → the Node.js server calls `Sigillum/bridge/blockchain_bridge.exe` → the bridge adds certificate data into the blockchain (and the bridge persistence now ensures data is stored) → QR code is returned.
- Verify a certificate by pasting QR data or manual entry in Sigillum UI → server calls the bridge to verify → result is shown.

Files of interest
-----------------
- `blockchain-project/lib/` — C source and headers for the blockchain library.
- `blockchain-project/app/` — Example app that links the library.
- `Sigillum/` — Node.js server (`server.js`), frontend (`public/`) and bridge (`Sigillum/bridge/`).

How to build & run (Windows - PowerShell)
-----------------------------------------
1) Build the C library (if needed):
   - Open a shell with MinGW/MSYS2 or ensure `gcc` and `ar` are available in PATH.
   - From `blockchain-project/lib` compile and archive the objects or run the provided build script if present.

2) Build the bridge and start the Sigillum server:
   ```powershell
   cd "c:\codes\Blockchain technology -Fods\Sigillum\bridge"
   .\build.bat

   cd "c:\codes\Blockchain technology -Fods\Sigillum"
   npm install
   npm start
   ```

3) Open http://localhost:3001 to use the web UI.

What I changed in this workspace
--------------------------------
- Added `blockchain-project/README.md` describing the AARKSnet library and the integration.
- Implemented persistent bridge logic in `Sigillum/bridge/blockchain_bridge.c` so issued certificates are persisted and verifiable across runs.
- Updated `Sigillum/server.js` to automatically record certificates (add + mine) so they are immediately verifiable.

If you want me to create a single commit and push these changes to your GitHub repository, tell me the remote name (usually `origin`) and confirm you want me to push.

@echo off
REM Windows build script for blockchain_bridge.exe
REM This script builds the bridge using the AARKSnet static library

set BLOCKCHAIN_DIR=..\..\blockchain-project\lib
set INCLUDE_DIR=%BLOCKCHAIN_DIR%\include
set LIB_DIR=%BLOCKCHAIN_DIR%\build
set LIBRARY=%LIB_DIR%\libAARKSnet.a

REM Check if library exists, if not build it
if not exist "%LIBRARY%" (
    echo AARKSnet library not found. Building it first...
    cd /d "%BLOCKCHAIN_DIR%"
    call build_lib.bat
    if %ERRORLEVEL% NEQ 0 (
        echo Failed to build AARKSnet library!
        exit /b 1
    )
    cd /d "%~dp0"
)

REM Build the bridge executable linking against the library
echo Building blockchain bridge...
gcc -Wall -O2 -I"%INCLUDE_DIR%" blockchain_bridge.c -L"%LIB_DIR%" -lAARKSnet -o blockchain_bridge.exe

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================
    echo Build successful: blockchain_bridge.exe created
    echo ============================================
) else (
    echo.
    echo Build failed!
    exit /b 1
)


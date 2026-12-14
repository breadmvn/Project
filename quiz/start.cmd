@echo off
cd /d "%~dp0"
if exist "runtime\node.exe" (
  runtime\node.exe server.js
) else (
  node server.js
)
pause

@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 투두 빌리지 (To-Do Village) 로컬 서버를 시작합니다...
start "" http://127.0.0.1:4173
node server.js
pause

@echo off
REM ������������ | ѧ�ţ�24001010728 | ʱ�䣺2026-11-19 | ��ģ�ͣ�DeepSeek-V4.1-Flash
REM һ��������˷��񣨶˿� 8728������������������� http://localhost:8728
title DongXianyu Backend 8728

cd /d "%~dp0backend"

if not exist "node_modules" call npm install
if not exist ".env" goto :DongNoEnv

echo [����] ��˷���http://localhost:8728
node server.js
echo [��ʾ] ������ֹͣ��
pause
exit /b 0

:DongNoEnv
echo [����] ȱ�� backend\.env �ļ��������������ݿ�ƾ�ݡ�
pause
exit /b 1

@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   我们的小屋 · 正在打开...
echo.
start "Cabin Server" /min python -m http.server 8123 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8123/"
echo   小屋已经在浏览器里打开了。
echo   如果浏览器没有自动打开，请访问 http://127.0.0.1:8123/
echo   关闭那个最小化的 Cabin Server 窗口即可停止本地服务。
echo.
timeout /t 4 >nul

@echo off
setlocal
cd /d "%~dp0app"

rem Asegura que la bandeja local de correo (Mailpit) esté escuchando.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = New-Object Net.Sockets.TcpClient; try { $c.Connect('127.0.0.1',1025); $c.Close() } catch { Start-Process -FilePath '%~dp0tools\mailpit\mailpit.exe' -ArgumentList '--smtp','127.0.0.1:1025','--listen','127.0.0.1:8025','--database','%~dp0tools\mailpit\mailpit.db' -WindowStyle Hidden }" >nul 2>&1

rem Ejecuta las tareas programadas de Snipe-IT: alertas, devoluciones,
rem auditorías y respaldo semanal.
C:\xampp\php\php.exe artisan schedule:run >> "%~dp0scheduler.log" 2>&1

endlocal

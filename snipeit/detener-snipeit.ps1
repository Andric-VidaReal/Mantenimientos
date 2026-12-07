param(
    [switch]$ConBase
)

$procesos = Get-CimInstance Win32_Process -Filter "Name = 'php.exe'" |
    Where-Object {
        $_.CommandLine -like '*8000*' -and (
            $_.CommandLine -like '*artisan serve*' -or
            $_.CommandLine -like '*SnipeIT*server.php*'
        )
    }

if ($procesos) {
    foreach ($p in $procesos) {
        Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
        Write-Host "Snipe-IT detenido (PID $($p.ProcessId))."
    }
} else {
    Write-Host 'Snipe-IT no estaba corriendo.'
}

if ($ConBase) {
    $mysql = Get-CimInstance Win32_Process -Filter "Name = 'mysqld.exe'" |
        Where-Object { $_.ExecutablePath -like '*xampp*mysql*' }
    foreach ($p in $mysql) {
        Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
        Write-Host "MariaDB detenido (PID $($p.ProcessId))."
    }
}

Start-Sleep -Seconds 1

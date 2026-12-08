$ErrorActionPreference = 'Stop'

$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
$php = 'C:\xampp\php\php.exe'
$mysqld = 'C:\xampp\mysql\bin\mysqld.exe'
$myini = 'C:\xampp\mysql\bin\my.ini'
$envFile = Join-Path $raiz 'app\.env'

# Usa la IP de la red local para que los QR impresos se puedan escanear
# desde un teléfono conectado al mismo WiFi.
$candidatos = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object {
        $_.IPAddress -notlike '127.*' -and
        $_.IPAddress -notlike '169.254.*' -and
        $_.InterfaceAlias -notmatch 'Loopback|vEthernet|VirtualBox|VMware|Bluetooth'
    }
$ip = ($candidatos | Select-Object -First 1).IPAddress
if (-not $ip) { $ip = '127.0.0.1' }
$url = "http://${ip}:8000"

# Mantiene la URL de la aplicación y de los QR alineada con la IP actual.
if (Test-Path $envFile) {
    $contenido = [IO.File]::ReadAllText($envFile)
    $contenido = [regex]::Replace($contenido, '(?m)^APP_URL=.*$', "APP_URL=$url")
    if ($contenido -match '(?m)^QR_BASE_URL=') {
        $contenido = [regex]::Replace($contenido, '(?m)^QR_BASE_URL=.*$', "QR_BASE_URL=$url")
    } else {
        $contenido = $contenido.TrimEnd() + "`r`nQR_BASE_URL=$url`r`n"
    }
    [IO.File]::WriteAllText($envFile, $contenido, (New-Object System.Text.UTF8Encoding($false)))
}

# Los QR se generan de nuevo con la dirección actual.
Get-ChildItem (Join-Path $raiz 'app\public\uploads\barcodes\qr-*.png') -ErrorAction SilentlyContinue |
    Remove-Item -Force -ErrorAction SilentlyContinue

# Evita que una configuración cacheada conserve la URL anterior.
Push-Location (Join-Path $raiz 'app')
& $php artisan config:clear 2>$null | Out-Null
Pop-Location

function Puerto-Abierto([string]$hostName, [int]$puerto) {
    try {
        $cliente = New-Object Net.Sockets.TcpClient
        $cliente.Connect($hostName, $puerto)
        $cliente.Close()
        return $true
    } catch {
        return $false
    }
}

if (-not (Puerto-Abierto '127.0.0.1' 3306)) {
    Write-Host 'Iniciando MariaDB...'
    Start-Process -FilePath $mysqld -ArgumentList "--defaults-file=$myini", '--standalone' -WindowStyle Hidden
    for ($i = 0; $i -lt 40; $i++) {
        Start-Sleep -Milliseconds 500
        if (Puerto-Abierto '127.0.0.1' 3306) { break }
    }
}

if (-not (Puerto-Abierto '127.0.0.1' 3306)) {
    Write-Host 'No se pudo iniciar MariaDB. Abre el panel de XAMPP y pulsa Start en MySQL.' -ForegroundColor Red
    Read-Host 'Enter para salir'
    exit 1
}

# Bandeja de correo local (Mailpit): recibe los avisos de Snipe-IT y los
# muestra en http://localhost:8025. No entrega correo a Internet.
$mailpit = Join-Path $raiz 'tools\mailpit\mailpit.exe'
if ((Test-Path $mailpit) -and (-not (Puerto-Abierto '127.0.0.1' 1025))) {
    Write-Host 'Iniciando Mailpit...'
    Start-Process -FilePath $mailpit `
        -ArgumentList '--smtp', '127.0.0.1:1025', '--listen', '127.0.0.1:8025', '--database', (Join-Path $raiz 'tools\mailpit\mailpit.db') `
        -WindowStyle Hidden
}

function Snipe-Responde {
    try {
        $r = Invoke-WebRequest "$url/login" -UseBasicParsing -TimeoutSec 3
        return ($r.StatusCode -eq 200)
    } catch {
        return $false
    }
}

if (-not (Snipe-Responde)) {
    # Si hay un servidor viejo escuchando solo en localhost, se reinicia
    # para que también acepte conexiones del teléfono.
    if (Puerto-Abierto '127.0.0.1' 8000) {
        $procesos = Get-CimInstance Win32_Process -Filter "Name = 'php.exe'" |
            Where-Object {
                $_.CommandLine -like '*8000*' -and (
                    $_.CommandLine -like '*artisan serve*' -or
                    $_.CommandLine -like '*SnipeIT*server.php*'
                )
            }
        foreach ($p in $procesos) {
            Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Seconds 1
    }

    Write-Host 'Iniciando Snipe-IT...'
    # max_execution_time=0 evita que PHP corte el servidor a los 10 minutos.
    Start-Process -FilePath $php `
        -ArgumentList '-d', 'max_execution_time=0', 'artisan', 'serve', '--host=0.0.0.0', '--port=8000' `
        -WorkingDirectory (Join-Path $raiz 'app') `
        -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $raiz 'servidor.log') `
        -RedirectStandardError (Join-Path $raiz 'servidor-error.log')
    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Milliseconds 500
        if (Snipe-Responde) { break }
    }
}

if (-not (Snipe-Responde)) {
    Write-Host 'No se pudo iniciar Snipe-IT. Revisa servidor-error.log.' -ForegroundColor Red
    Read-Host 'Enter para salir'
    exit 1
}

Write-Host "Listo: $url" -ForegroundColor Green
Write-Host 'En este equipo también puedes usar http://localhost:8000' -ForegroundColor DarkGray
Write-Host 'Correo local (Mailpit): http://localhost:8025' -ForegroundColor DarkGray
Start-Process $url
Start-Sleep -Seconds 2

$ErrorActionPreference = 'Stop'
$ruleName = 'Snipe-IT 8000'

$existente = netsh advfirewall firewall show rule name="$ruleName" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "La regla '$ruleName' ya existe. El teléfono puede conectarse." -ForegroundColor Green
    Read-Host 'Enter para salir'
    exit 0
}

Write-Host 'Se pedirá permiso de administrador para abrir el puerto 8000...' -ForegroundColor Yellow
Start-Process -FilePath 'netsh.exe' -ArgumentList @(
    'advfirewall', 'firewall', 'add', 'rule',
    "name=$ruleName",
    'dir=in',
    'action=allow',
    'protocol=TCP',
    'localport=8000',
    'profile=any'
) -Verb RunAs -Wait

Write-Host 'Listo. Ahora el teléfono puede abrir la dirección de la red local.' -ForegroundColor Green
Read-Host 'Enter para salir'

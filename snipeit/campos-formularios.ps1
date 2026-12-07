$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$token = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token = $token; username = 'andric'; password = '0123456789' }

foreach ($ruta in @('categories/create','manufacturers/create','models/create','locations/create','suppliers/create','departments/create','companies/create','statuslabels/create','depreciations/create','fields/create','hardware/create','licenses/create','accessories/create','consumables/create','components/create','users/create','kits/create')) {
    $resp = Invoke-WebRequest "$base/$ruta" -UseBasicParsing -WebSession $s -TimeoutSec 40
    $nombres = [regex]::Matches($resp.Content, 'name="([^"]+)"') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
    "==== $ruta (" + $resp.StatusCode + ") ===="
    ($nombres -join ', ')
}

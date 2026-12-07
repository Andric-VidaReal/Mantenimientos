$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$rutas = Get-Content 'C:\Users\PC-vidareal\Documents\SnipeIT\rutas-get.txt' |
    Where-Object {
        $_ -and
        $_ -notmatch '^_debugbar' -and
        $_ -notmatch '^api/' -and
        $_ -notmatch '^oauth/' -and
        $_ -notmatch '^scim/' -and
        $_ -notmatch '^saml/' -and
        $_ -notmatch '^setup' -and
        $_ -notmatch '^logout' -and
        $_ -notmatch '^livewire/' -and
        $_ -notmatch '^login' -and
        $_ -notmatch '^password/reset' -and
        $_ -notmatch '^two-factor' -and
        $_ -ne 'health'
    } | Sort-Object -Unique

$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$token = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 `
    -Body @{ _token = $token; username = 'andric'; password = '0123456789' }

$resultados = @()
foreach ($r in $rutas) {
    $url = "$base/" + $r.TrimStart('/')
    try {
        $resp = Invoke-WebRequest $url -UseBasicParsing -WebSession $s -TimeoutSec 40 -MaximumRedirection 3
        $status = [int]$resp.StatusCode
        $cuerpo = $resp.Content
        $tieneError = ($cuerpo -match 'Whoops|Server Error|SQLSTATE|Undefined variable|Call to a member function')
        $final = $resp.BaseResponse.ResponseUri.AbsolutePath
        $resultados += [pscustomobject]@{ Ruta = $r; Status = $status; Final = $final; ErrorPHP = $tieneError }
    } catch {
        $codigo = 0
        if ($_.Exception.Response) { $codigo = [int]$_.Exception.Response.StatusCode }
        $resultados += [pscustomobject]@{ Ruta = $r; Status = $codigo; Final = ''; ErrorPHP = $true }
    }
}

"probadas: $($resultados.Count)"
"OK (200): " + ($resultados | Where-Object { $_.Status -eq 200 -and -not $_.ErrorPHP }).Count
"---- NO 200 o con error ----"
$malas = $resultados | Where-Object { $_.Status -ne 200 -or $_.ErrorPHP }
if ($malas) { $malas | Format-Table -AutoSize | Out-String -Width 200 } else { "ninguna" }
$resultados | Export-Csv 'C:\Users\PC-vidareal\Documents\SnipeIT\resultado-rutas.csv' -NoTypeInformation -Encoding UTF8


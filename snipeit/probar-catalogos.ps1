$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$token0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token = $token0; username = 'andric'; password = '0123456789' }

# el token cambia al iniciar sesion: se toma de una pagina autenticada
$pagina = Invoke-WebRequest "$base/categories/create" -UseBasicParsing -WebSession $s -TimeoutSec 30
$token = ([regex]::Match($pagina.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value

function Post-Form([string]$ruta, [hashtable]$datos) {
    $datos['_token'] = $token
    try {
        $r = Invoke-WebRequest "$base/$ruta" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 60 -Body $datos
        return [pscustomobject]@{ Ok = $true; Status = $r.StatusCode; Url = $r.BaseResponse.ResponseUri.AbsolutePath; Contenido = $r.Content }
    } catch {
        $codigo = 0
        if ($_.Exception.Response) { $codigo = [int]$_.Exception.Response.StatusCode }
        $texto = ''
        if ($_.Exception.Response) {
            $reader = New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())
            $texto = $reader.ReadToEnd()
        }
        return [pscustomobject]@{ Ok = $false; Status = $codigo; Url = ''; Contenido = $texto }
    }
}

function Ver-Si-Aparece([string]$ruta, [string]$texto) {
    $r = Invoke-WebRequest "$base/$ruta" -UseBasicParsing -WebSession $s -TimeoutSec 60
    return ($r.Content -match [regex]::Escape($texto))
}

$pruebas = @()
function Registrar([string]$nombre, [bool]$ok, [string]$detalle) {
    $script:pruebas += [pscustomobject]@{ Prueba = $nombre; Resultado = $(if ($ok) { 'OK' } else { 'FALLO' }); Detalle = $detalle }
    Write-Host ("[{0}] {1} {2}" -f $(if ($ok) { 'OK' } else { 'FALLO' }), $nombre, $detalle)
}

# ---------- CATEGORIA ----------
$r = Post-Form 'categories' @{ name = 'Laptop'; category_type = 'asset'; require_acceptance = '0'; checkin_email = '0' }
Registrar 'Crear categoria' ($r.Ok -and (Ver-Si-Aparece 'categories' 'Laptop')) ("status=" + $r.Status)

# ---------- FABRICANTE ----------
$r = Post-Form 'manufacturers' @{ name = 'Dell' }
Registrar 'Crear fabricante' ($r.Ok -and (Ver-Si-Aparece 'manufacturers' 'Dell')) ("status=" + $r.Status)

# ---------- LOCALIZACION ----------
$r = Post-Form 'locations' @{ name = 'Oficina Central' }
Registrar 'Crear localizacion' ($r.Ok -and (Ver-Si-Aparece 'locations' 'Oficina Central')) ("status=" + $r.Status)

# ---------- PROVEEDOR ----------
$r = Post-Form 'suppliers' @{ name = 'Proveedor Prueba' }
Registrar 'Crear proveedor' ($r.Ok -and (Ver-Si-Aparece 'suppliers' 'Proveedor Prueba')) ("status=" + $r.Status)

# ---------- EMPRESA ----------
$r = Post-Form 'companies' @{ name = 'Iglesia Vida Real' }
Registrar 'Crear empresa' ($r.Ok -and (Ver-Si-Aparece 'companies' 'Iglesia Vida Real')) ("status=" + $r.Status)

# ---------- DEPARTAMENTO ----------
$r = Post-Form 'departments' @{ name = 'Sistemas' }
Registrar 'Crear departamento' ($r.Ok -and (Ver-Si-Aparece 'departments' 'Sistemas')) ("status=" + $r.Status)

# ---------- DEPRECIACION ----------
$r = Post-Form 'depreciations' @{ name = '3 anos'; months = '36'; depreciation_min = '0' }
Registrar 'Crear depreciacion' ($r.Ok -and (Ver-Si-Aparece 'depreciations' '3 anos')) ("status=" + $r.Status)

# ---------- CAMPO PERSONALIZADO ----------
$r = Post-Form 'fields' @{ name = 'Condicion'; element = 'listbox'; format = 'ANY'; field_values = 'Bueno' + "`r`n" + 'Regular' + "`r`n" + 'Malo'; show_in_email = '0'; field_encrypted = '0'; is_unique = '0' }
Registrar 'Crear campo personalizado' ($r.Ok -and (Ver-Si-Aparece 'fields' 'Condicion')) ("status=" + $r.Status)

# ---------- MODELO ----------
$cats = Invoke-WebRequest "$base/categories" -UseBasicParsing -WebSession $s -TimeoutSec 30
$catId = ([regex]::Match($cats.Content, 'categories/(\d+)/edit')).Groups[1].Value
$mans = Invoke-WebRequest "$base/manufacturers" -UseBasicParsing -WebSession $s -TimeoutSec 30
$manId = ([regex]::Match($mans.Content, 'manufacturers/(\d+)/edit')).Groups[1].Value
"ids detectados: categoria=$catId fabricante=$manId"
$r = Post-Form 'models' @{ name = 'Latitude 5420'; category_id = $catId; manufacturer_id = $manId; model_number = 'L5420'; requestable = '0' }
Registrar 'Crear modelo' ($r.Ok -and (Ver-Si-Aparece 'models' 'Latitude 5420')) ("status=" + $r.Status)

""
"==== RESUMEN ===="
$pruebas | Format-Table -AutoSize | Out-String -Width 200
"fallos: " + ($pruebas | Where-Object { $_.Resultado -eq 'FALLO' }).Count
$pruebas | Export-Csv 'C:\Users\PC-vidareal\Documents\SnipeIT\resultado-catalogos.csv' -NoTypeInformation -Encoding UTF8

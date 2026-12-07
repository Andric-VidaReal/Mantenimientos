$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/licenses/1/edit" -UseBasicParsing -WebSession $s -TimeoutSec 30
$token = ([regex]::Match($pagina.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value

function Post-Form([string]$ruta, [hashtable]$datos) {
    $datos['_token'] = $token
    try {
        $r = Invoke-WebRequest "$base/$ruta" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 60 -Body $datos
        return [pscustomobject]@{ Ok=$true; Status=$r.StatusCode; Url=$r.BaseResponse.ResponseUri.AbsolutePath }
    } catch {
        $codigo=0
        if ($_.Exception.Response) { $codigo=[int]$_.Exception.Response.StatusCode }
        return [pscustomobject]@{ Ok=$false; Status=$codigo; Url='' }
    }
}
function Sql([string]$q) { & C:\xampp\mysql\bin\mysql.exe -u root snipeit -N -e $q }

"---- actualizar licencia con depreciacion ----"
$r = Post-Form 'licenses/1' @{ _method='PUT'; name='Office 365'; seats='5'; category_id='4'; manufacturer_id='2'; supplier_id='1'; company_id='1'; depreciation_id='1'; purchase_date='2026-01-01'; expiration_date='2027-01-01'; purchase_cost='1200'; reassignable='1'; maintained='0' }
"status=" + $r.Status
Sql "SELECT CONCAT('depreciacion=',IFNULL(depreciation_id,'NULL')) FROM licenses WHERE id=1;"

"---- exportar licencias otra vez ----"
try {
  $r = Invoke-WebRequest "$base/reports/export/licenses" -UseBasicParsing -WebSession $s -TimeoutSec 60
  $linea = ($r.Content -split "`n")[0]
  "export -> status=" + $r.StatusCode + " tipo=" + $r.Headers['Content-Type'] + " primera=" + $linea.Substring(0,[Math]::Min(90,$linea.Length))
} catch { "export -> ERROR: " + $_.Exception.Message }

"---- etiqueta PDF del equipo ----"
try {
  $r = Invoke-WebRequest "$base/hardware/2/label" -UseBasicParsing -WebSession $s -TimeoutSec 60
  "label -> status=" + $r.StatusCode + " tipo=" + $r.Headers['Content-Type'] + " bytes=" + $r.RawContentLength
} catch { "label -> ERROR: " + $_.Exception.Message }

"---- crear equipo nuevo (flujo clonar: POST a /hardware) ----"
$r = Post-Form 'hardware' @{
    'asset_tags[1]'='VR-TEST-002'; 'serials[1]'='SN-TEST-002'; name='Laptop clonada'
    model_id='2'; status_id='1'; rtd_location_id='2'; company_id='1'; supplier_id='1'
    purchase_date='2026-01-15'; purchase_cost='5000'; requestable='0'
}
"clon -> status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT(id,'|',asset_tag,'|',serial,'|',name) FROM assets ORDER BY id;"

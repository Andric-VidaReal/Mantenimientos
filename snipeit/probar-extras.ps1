$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/fields/fieldsets/create" -UseBasicParsing -WebSession $s -TimeoutSec 30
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

"---- conjunto de campos ----"
$r = Post-Form 'fields/fieldsets' @{ name='Ficha tecnica' }
"fieldset -> status=" + $r.Status + " url=" + $r.Url
$fid = (Sql "SELECT id FROM custom_fields WHERE name='Condicion' ORDER BY id DESC LIMIT 1;").Trim()
$setid = (Sql "SELECT id FROM custom_fieldsets ORDER BY id DESC LIMIT 1;").Trim()
"campo=$fid fieldset=$setid"
$r = Post-Form "fields/optional/$setid/$fid" @{}
"asociar campo -> status=" + $r.Status
Sql "SELECT CONCAT('asociaciones=',COUNT(*)) FROM custom_field_custom_fieldset;"

"---- kit ----"
$r = Post-Form 'kits' @{ name='Kit de prueba' }
"kit -> status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('kits=',COUNT(*)) FROM kits;"

"---- codigo de barras del equipo ----"
try {
  $r = Invoke-WebRequest "$base/hardware/2/barcode" -UseBasicParsing -WebSession $s -TimeoutSec 40
  "barcode -> status=" + $r.StatusCode + " tipo=" + $r.Headers['Content-Type'] + " bytes=" + $r.RawContentLength
} catch { "barcode -> ERROR: " + $_.Exception.Message }

"---- exportaciones CSV ----"
foreach ($ruta in @('reports/export/licenses','reports/export/accessories','reports/export/asset_maintenances','reports/export/depreciation','users/export')) {
  try {
    $r = Invoke-WebRequest "$base/$ruta" -UseBasicParsing -WebSession $s -TimeoutSec 60
    $linea = ($r.Content -split "`n")[0]
    "$ruta -> status=" + $r.StatusCode + " tipo=" + $r.Headers['Content-Type'] + " primera_linea=" + $linea.Substring(0,[Math]::Min(80,$linea.Length))
  } catch { "$ruta -> ERROR: " + $_.Exception.Message }
}

"---- clonar equipo ----"
$r = Post-Form 'hardware/2/clone' @{
    'asset_tags[1]'='VR-TEST-002'; 'serials[1]'='SN-TEST-002'; name='Laptop clonada'
    model_id='2'; status_id='1'; rtd_location_id='2'; company_id='1'; supplier_id='1'
    purchase_date='2026-01-15'; purchase_cost='5000'; requestable='0'
}
"clon -> status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('equipos=',COUNT(*)) FROM assets; SELECT CONCAT(id,'|',asset_tag,'|',serial) FROM assets ORDER BY id;"

$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/hardware/2/checkout" -UseBasicParsing -WebSession $s -TimeoutSec 30
$token = ([regex]::Match($pagina.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value

function Post-Form([string]$ruta, [hashtable]$datos) {
    $datos['_token'] = $token
    try {
        $r = Invoke-WebRequest "$base/$ruta" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 60 -Body $datos
        return [pscustomobject]@{ Ok=$true; Status=$r.StatusCode; Url=$r.BaseResponse.ResponseUri.AbsolutePath; Contenido=$r.Content }
    } catch {
        $codigo=0; $texto=''
        if ($_.Exception.Response) {
            $codigo=[int]$_.Exception.Response.StatusCode
            $reader=New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())
            $texto=$reader.ReadToEnd()
        }
        return [pscustomobject]@{ Ok=$false; Status=$codigo; Url=''; Contenido=$texto }
    }
}
function Sql([string]$q) { & C:\xampp\mysql\bin\mysql.exe -u root snipeit -N -e $q }

# ---- tipos de mantenimiento disponibles ----
$m = Invoke-WebRequest "$base/hardware/maintenances/create" -UseBasicParsing -WebSession $s -TimeoutSec 30
$select = [regex]::Match($m.Content, '(?s)<select[^>]*name="asset_maintenance_type".*?</select>').Value
"tipos de mantenimiento: " + (([regex]::Matches($select, 'value="([^"]*)"') | ForEach-Object { $_.Groups[1].Value }) -join ' | ')

"---- 1) ASIGNAR (checkout) ----"
$r = Post-Form 'hardware/2/checkout' @{ checkout_to_type='user'; assigned_user='2'; status_id='1'; checkout_at='2026-12-03'; expected_checkin=''; note='Prueba de asignacion' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('asignado_a=', IFNULL(assigned_to,'NULL'), ' tipo=', IFNULL(assigned_type,'NULL'), ' estado=', status_id) FROM assets WHERE id=2;"

"---- 2) DEVOLVER (checkin) ----"
$r = Post-Form 'hardware/2/checkin' @{ status_id='1'; checkin_at='2026-12-03'; location_id='2'; note='Prueba de devolucion' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('asignado_a=', IFNULL(assigned_to,'NULL'), ' estado=', status_id, ' ubicacion=', IFNULL(location_id,'NULL')) FROM assets WHERE id=2;"

"---- 3) CREAR MANTENIMIENTO ----"
$r = Post-Form 'hardware/maintenances' @{ asset_id='2'; title='Cambio de pasta termica'; asset_maintenance_type='Repair'; start_date='2026-12-01'; completion_date=''; cost='150'; is_warranty='0'; notes='Prueba de mantenimiento'; supplier_id='1' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('id=',id,' titulo=',title,' tipo=',asset_maintenance_type,' costo=',cost,' fin=',IFNULL(completion_date,'NULL')) FROM asset_maintenances;"

"---- 4) COMPLETAR MANTENIMIENTO ----"
$mid = (Sql "SELECT id FROM asset_maintenances ORDER BY id DESC LIMIT 1;").Trim()
if ($mid) {
    $r = Post-Form "hardware/maintenances/$mid" @{ _method='PUT'; asset_id='2'; title='Cambio de pasta termica'; asset_maintenance_type='Repair'; start_date='2026-12-01'; completion_date='2026-12-02'; cost='150'; is_warranty='0'; notes='Completado en prueba'; supplier_id='1' }
    "status=" + $r.Status + " url=" + $r.Url
    Sql "SELECT CONCAT('id=',id,' fin=',IFNULL(completion_date,'NULL')) FROM asset_maintenances WHERE id=$mid;"
} else { "no se encontro mantenimiento" }

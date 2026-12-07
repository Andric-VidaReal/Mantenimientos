$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/accessories/1/checkin" -UseBasicParsing -WebSession $s -TimeoutSec 30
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

"---- devolver licencia (asiento 1) ----"
$r = Post-Form 'licenses/1/checkin' @{ note='Devolucion de prueba'; checkin_at='2026-12-03' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('asiento=',id,' usuario=',IFNULL(assigned_to,'NULL')) FROM license_seats WHERE id=1;"

"---- devolver accesorio (registro 1) ----"
$r = Post-Form 'accessories/1/checkin' @{ checkin_at='2026-12-03'; note='Devolucion accesorio' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('registros restantes=',COUNT(*)) FROM accessories_users;"

"---- devolver componente (registro 1) ----"
$r = Post-Form 'components/1/checkin' @{ checkin_qty='1'; note='Devolucion componente' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('registros restantes=',COUNT(*)) FROM components_assets;"

"---- historial de acciones ----"
Sql "SELECT CONCAT(action_type,' | ',item_type,' | ',IFNULL(item_id,'-')) FROM action_logs ORDER BY id DESC LIMIT 8;"

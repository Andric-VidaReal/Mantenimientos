$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/licenses/1/checkout" -UseBasicParsing -WebSession $s -TimeoutSec 30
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

"---- asignar licencia a andric ----"
$r = Post-Form 'licenses/1/checkout' @{ checkout_to_type='user'; assigned_to='2'; note='Prueba licencia' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('asiento id=',id,' licencia=',license_id,' usuario=',IFNULL(assigned_to,'NULL')) FROM license_seats;"

"---- asignar accesorio a andric ----"
$r = Post-Form 'accessories/1/checkout' @{ assigned_to='2'; note='Prueba accesorio' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('accesorio id=',accessory_id,' usuario=',IFNULL(assigned_to,'NULL'),' qty=',qty) FROM accessories_users;"

"---- entregar consumible a andric ----"
$r = Post-Form 'consumables/1/checkout' @{ assigned_to='2'; note='Prueba consumible' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('consumible id=',consumable_id,' usuario=',IFNULL(assigned_to,'NULL'),' qty=',qty) FROM consumables_users;"

"---- instalar componente en el equipo 2 ----"
$r = Post-Form 'components/1/checkout' @{ asset_id='2'; assigned_qty='1'; note='Prueba componente' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('componente id=',component_id,' equipo=',asset_id,' qty=',assigned_qty) FROM components_assets;"

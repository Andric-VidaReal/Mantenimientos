$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/hardware/audit/2" -UseBasicParsing -WebSession $s -TimeoutSec 30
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

"---- auditoria del equipo ----"
$r = Post-Form 'hardware/audit/2' @{ location_id='2'; next_audit_date='2027-06-01'; note='Auditoria de prueba'; update_location='1' }
"auditoria -> status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('proxima auditoria=',IFNULL(next_audit_date,'NULL')) FROM assets WHERE id=2;"

"---- crear estado ----"
$r = Post-Form 'statuslabels' @{ name='En resguardo'; statuslabel_types='deployable'; color='#00a65a'; show_in_nav='0'; default_label='0'; notes='Prueba' }
"estado -> status=" + $r.Status
$sid = (Sql "SELECT id FROM status_labels WHERE name='En resguardo';").Trim()
"id estado: $sid"
Sql "SELECT CONCAT('estados=',COUNT(*)) FROM status_labels;"

"---- eliminar estado ----"
if ($sid) {
  $r = Post-Form "statuslabels/$sid" @{ _method='DELETE' }
  "borrar estado -> status=" + $r.Status
  Sql "SELECT CONCAT('estados=',COUNT(*)) FROM status_labels;"
}

"---- crear grupo ----"
$r = Post-Form 'admin/groups' @{ name='Tecnicos'; 'permission[assets.view]'='1'; 'permission[assets.edit]'='1'; 'permission[reports.view]'='1' }
"grupo -> status=" + $r.Status + " url=" + $r.Url
$gid = (Sql "SELECT id FROM permission_groups WHERE name='Tecnicos';").Trim()
"id grupo: $gid"
"---- eliminar grupo ----"
if ($gid) {
  $r = Post-Form "admin/groups/$gid" @{ _method='DELETE' }
  "borrar grupo -> status=" + $r.Status
}
Sql "SELECT CONCAT('grupos=',GROUP_CONCAT(name)) FROM permission_groups;"

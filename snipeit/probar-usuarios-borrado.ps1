$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/users/create" -UseBasicParsing -WebSession $s -TimeoutSec 30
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

"---- crear usuario ----"
$r = Post-Form 'users' @{
    first_name='Tecnico'; last_name='Prueba'; username='tecnico'; email='tecnico@vidareal.tv'
    password='Prueba2026!'; password_confirmation='Prueba2026!'; activated='1'; show_in_list='1'
    'groups[]'='1'
}
"status=" + $r.Status + " url=" + $r.Url
$uid = (Sql "SELECT id FROM users WHERE username='tecnico';").Trim()
"id creado: $uid"
Sql "SELECT CONCAT('usuario=',username,' nombre=',first_name,' ',last_name,' email=',email) FROM users WHERE id=$uid;"

"---- editar usuario ----"
$r = Post-Form "users/$uid" @{ _method='PUT'; first_name='Tecnico'; last_name='Editado'; username='tecnico'; email='tecnico@vidareal.tv'; activated='1'; 'groups[]'='1' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('apellido=',last_name) FROM users WHERE id=$uid;"

"---- eliminar usuario ----"
$r = Post-Form "users/$uid" @{ _method='DELETE' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('usuarios con username tecnico=',COUNT(*)) FROM users WHERE username='tecnico';"
Sql "SELECT CONCAT('eliminados (soft)=',COUNT(*)) FROM users WHERE username='tecnico' AND deleted_at IS NOT NULL;"

"---- eliminar equipo (soft delete) ----"
$r = Post-Form 'hardware/2' @{ _method='DELETE' }
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('equipo 2 eliminado=',IF(deleted_at IS NULL,'NO','SI')) FROM assets WHERE id=2;"

"---- restaurar equipo ----"
$r = Post-Form 'hardware/2/restore' @{}
"status=" + $r.Status + " url=" + $r.Url
Sql "SELECT CONCAT('equipo 2 eliminado=',IF(deleted_at IS NULL,'NO','SI')) FROM assets WHERE id=2;"

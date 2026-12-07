$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/categories/create" -UseBasicParsing -WebSession $s -TimeoutSec 30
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

"---- categorias por tipo ----"
foreach ($par in @(@('Software','license'), @('Accesorios','accessory'), @('Consumibles','consumable'), @('Componentes','component'))) {
    $r = Post-Form 'categories' @{ name=$par[0]; category_type=$par[1] }
    "categoria $($par[0]) ($($par[1])) -> status=" + $r.Status
}
Sql "SELECT CONCAT(id,'|',name,'|',category_type) FROM categories ORDER BY id;"

$catLic = (Sql "SELECT id FROM categories WHERE category_type='license' ORDER BY id DESC LIMIT 1;").Trim()
$catAcc = (Sql "SELECT id FROM categories WHERE category_type='accessory' ORDER BY id DESC LIMIT 1;").Trim()
$catCon = (Sql "SELECT id FROM categories WHERE category_type='consumable' ORDER BY id DESC LIMIT 1;").Trim()
$catCom = (Sql "SELECT id FROM categories WHERE category_type='component' ORDER BY id DESC LIMIT 1;").Trim()
"ids: licencia=$catLic accesorio=$catAcc consumible=$catCon componente=$catCom"

"---- licencia ----"
$r = Post-Form 'licenses' @{ name='Office 365'; seats='5'; category_id=$catLic; manufacturer_id='2'; supplier_id='1'; company_id='1'; purchase_date='2026-01-01'; expiration_date='2027-01-01'; purchase_cost='1200'; order_number='LIC-001'; license_email='andric@vidareal.tv'; license_name='Andric Castillo'; reassignable='1'; maintained='0'; notes='Prueba' }
"licencia -> status=" + $r.Status

"---- accesorio ----"
$r = Post-Form 'accessories' @{ name='Mouse USB'; qty='10'; category_id=$catAcc; manufacturer_id='2'; supplier_id='1'; location_id='2'; company_id='1'; purchase_date='2026-01-01'; purchase_cost='50'; min_amt='2'; model_number='MS-01'; notes='Prueba' }
"accesorio -> status=" + $r.Status

"---- consumible ----"
$r = Post-Form 'consumables' @{ name='Toner Negro'; qty='20'; category_id=$catCon; manufacturer_id='2'; supplier_id='1'; location_id='2'; company_id='1'; purchase_date='2026-01-01'; purchase_cost='25'; min_amt='3'; item_no='TN-01'; notes='Prueba' }
"consumible -> status=" + $r.Status

"---- componente ----"
$r = Post-Form 'components' @{ name='RAM 8GB'; qty='5'; category_id=$catCom; supplier_id='1'; location_id='2'; company_id='1'; purchase_date='2026-01-01'; purchase_cost='300'; min_amt='1'; serial='RAM-SN-01'; notes='Prueba' }
"componente -> status=" + $r.Status

"---- estado en base ----"
Sql "SELECT CONCAT('licencia id=',id,' asientos=',seats) FROM licenses;"
Sql "SELECT CONCAT('accesorio id=',id,' qty=',qty) FROM accessories;"
Sql "SELECT CONCAT('consumible id=',id,' qty=',qty) FROM consumables;"
Sql "SELECT CONCAT('componente id=',id,' qty=',qty) FROM components;"

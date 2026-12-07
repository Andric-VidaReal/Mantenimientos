$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8000'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest "$base/login" -UseBasicParsing -WebSession $s -TimeoutSec 30
$t0 = ([regex]::Match($login.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value
$null = Invoke-WebRequest "$base/login" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 30 -Body @{ _token=$t0; username='andric'; password='0123456789' }
$pagina = Invoke-WebRequest "$base/hardware/create" -UseBasicParsing -WebSession $s -TimeoutSec 30
$token = ([regex]::Match($pagina.Content, 'name="_token"\s+value="([^"]+)"')).Groups[1].Value

function Post-Form([string]$ruta, [hashtable]$datos) {
    $datos['_token'] = $token
    try {
        $r = Invoke-WebRequest "$base/$ruta" -Method Post -WebSession $s -UseBasicParsing -TimeoutSec 60 -Body $datos
        return [pscustomobject]@{ Ok=$true; Status=$r.StatusCode; Url=$r.BaseResponse.ResponseUri.AbsolutePath; Contenido=$r.Content }
    } catch {
        $codigo = 0; $texto = ''
        if ($_.Exception.Response) {
            $codigo = [int]$_.Exception.Response.StatusCode
            $reader = New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())
            $texto = $reader.ReadToEnd()
        }
        return [pscustomobject]@{ Ok=$false; Status=$codigo; Url=''; Contenido=$texto }
    }
}

# modelo ya creado (id 2)

# equipo
$r = Post-Form 'hardware' @{
    'asset_tags[1]' = 'VR-TEST-001'
    'serials[1]' = 'SN-TEST-001'
    name = 'Laptop de prueba'
    model_id = '2'
    status_id = '1'
    rtd_location_id = '2'
    company_id = '1'
    supplier_id = '1'
    purchase_date = '2026-01-15'
    purchase_cost = '5000'
    order_number = 'ORD-001'
    warranty_months = '24'
    requestable = '0'
}
"equipo -> status=" + $r.Status + " url=" + $r.Url
if ($r.Status -ne 302 -and $r.Status -ne 200) { "cuerpo: " + ($r.Contenido -replace '<[^>]+>',' ' -replace '\s+',' ').Substring(0,[Math]::Min(400,$r.Contenido.Length)) }


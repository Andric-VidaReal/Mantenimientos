<?php

/**
 * Crea datos de ejemplo coherentes en la instalación local de Snipe-IT.
 * Ejecutar desde C:\Users\PC-vidareal\Documents\Mantenimientos\snipeit con:
 *   C:\xampp\php\php.exe crear-datos-ejemplo.php
 *
 * Es seguro volver a ejecutarlo: reutiliza los registros que ya existan.
 */

require __DIR__.'/app/vendor/autoload.php';
$app = require_once __DIR__.'/app/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Accessory;
use App\Models\Asset;
use App\Models\AssetDeliveryAct;
use App\Models\AssetMaintenance;
use App\Models\AssetModel;
use App\Models\Category;
use App\Models\CheckoutRequest;
use App\Models\Company;
use App\Models\Component;
use App\Models\Consumable;
use App\Models\Department;
use App\Models\Depreciation;
use App\Models\License;
use App\Models\Location;
use App\Models\Manufacturer;
use App\Models\PredefinedKit;
use App\Models\Statuslabel;
use App\Models\Supplier;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

$admin = User::findOrFail(2);
Auth::guard('web')->setUser($admin);

// ---------------------------------------------------------------------------
// Estados esenciales del sistema (los cinco del inventario original).
// ---------------------------------------------------------------------------
$estadosBase = [
    1 => [
        'name' => 'Disponible',
        'deployable' => 1, 'pending' => 0, 'archived' => 0,
        'color' => '#2196f3', 'default_label' => 1, 'show_in_nav' => 1,
        'notes' => 'Equipo disponible para asignar.',
    ],
    2 => [
        'name' => 'Asignado',
        'deployable' => 1, 'pending' => 0, 'archived' => 0,
        'color' => '#4caf50', 'default_label' => 0, 'show_in_nav' => 1,
        'notes' => 'Equipo asignado a una persona.',
    ],
    3 => [
        'name' => 'Mantenimiento',
        'deployable' => 0, 'pending' => 1, 'archived' => 0,
        'color' => '#ff9800', 'default_label' => 0, 'show_in_nav' => 1,
        'notes' => 'Equipo en mantenimiento o reparación.',
    ],
    4 => [
        'name' => 'Obsoleto',
        'deployable' => 0, 'pending' => 0, 'archived' => 0,
        'color' => '#f44336', 'default_label' => 0, 'show_in_nav' => 1,
        'notes' => 'Equipo obsoleto, ya no se utiliza.',
    ],
    5 => [
        'name' => 'Baja/Donado',
        'deployable' => 0, 'pending' => 0, 'archived' => 1,
        'color' => '#9c27b0', 'default_label' => 0, 'show_in_nav' => 1,
        'notes' => 'Equipo dado de baja o donado.',
    ],
];

foreach ($estadosBase as $estadoId => $datosEstado) {
    $estado = Statuslabel::find($estadoId);

    if (! $estado) {
        $estado = new Statuslabel();
        $estado->id = $estadoId;
    }

    $estado->name = $datosEstado['name'];
    $estado->deployable = $datosEstado['deployable'];
    $estado->pending = $datosEstado['pending'];
    $estado->archived = $datosEstado['archived'];
    $estado->color = $datosEstado['color'];
    $estado->default_label = $datosEstado['default_label'];
    $estado->show_in_nav = $datosEstado['show_in_nav'];
    $estado->notes = $datosEstado['notes'];
    $estado->save();
}

function aviso($texto)
{
    echo $texto.PHP_EOL;
}

function usuarioEjemplo(array $datos)
{
    $usuario = User::where('username', $datos['username'])->first();
    if ($usuario) {
        return $usuario;
    }

    return User::create($datos);
}

/**
 * Genera una firma de ejemplo con aspecto manuscrito (PNG en base64).
 */
function firmaEjemplo($nombre)
{
    if (! extension_loaded('gd')) {
        return null;
    }

    $fuentes = [
        'C:/Windows/Fonts/segoesc.ttf',
        'C:/Windows/Fonts/Inkfree.ttf',
        'C:/Windows/Fonts/Gabriola.ttf',
    ];

    $fuente = null;
    foreach ($fuentes as $candidata) {
        if (file_exists($candidata)) {
            $fuente = $candidata;
            break;
        }
    }

    if (! $fuente) {
        return null;
    }

    $ancho = 900;
    $alto = 240;
    $imagen = imagecreatetruecolor($ancho, $alto);
    $blanco = imagecolorallocate($imagen, 255, 255, 255);
    $tinta = imagecolorallocate($imagen, 31, 58, 95);
    imagefill($imagen, 0, 0, $blanco);

    imagettftext($imagen, 54, 0, 55, 150, $tinta, $fuente, $nombre);

    // Trazo inferior para darle aspecto de firma.
    imagesetthickness($imagen, 2);
    imageline($imagen, 55, 178, 560, 172, $tinta);
    imageline($imagen, 560, 172, 660, 180, $tinta);

    ob_start();
    imagepng($imagen);
    $png = ob_get_clean();
    imagedestroy($imagen);

    return 'data:image/png;base64,'.base64_encode($png);
}

// ---------------------------------------------------------------------------
// Empresas, localizaciones y departamentos
// ---------------------------------------------------------------------------
$empresaIglesia = Company::firstOrCreate(['name' => 'Iglesia Vida Real']);
$empresaTV = Company::firstOrCreate(['name' => 'Vida Real TV']);
$empresaFundacion = Company::firstOrCreate(['name' => 'Fundación Vida Real']);

$locCentral = Location::firstOrCreate(['name' => 'Oficina Central'], [
    'address' => '5a Avenida 10-50, Zona 1',
    'city' => 'Ciudad de Guatemala',
    'state' => 'Guatemala',
    'country' => 'GT',
    'currency' => 'GTQ',
]);
$locEstudio = Location::firstOrCreate(['name' => 'Estudio de TV'], [
    'address' => '5a Avenida 10-50, Zona 1',
    'city' => 'Ciudad de Guatemala',
    'state' => 'Guatemala',
    'country' => 'GT',
    'currency' => 'GTQ',
]);
$locEdicion = Location::firstOrCreate(['name' => 'Sala de Edición'], [
    'address' => '5a Avenida 10-50, Zona 1',
    'city' => 'Ciudad de Guatemala',
    'state' => 'Guatemala',
    'country' => 'GT',
    'currency' => 'GTQ',
]);
$locRecepcion = Location::firstOrCreate(['name' => 'Recepción'], [
    'address' => '5a Avenida 10-50, Zona 1',
    'city' => 'Ciudad de Guatemala',
    'state' => 'Guatemala',
    'country' => 'GT',
    'currency' => 'GTQ',
]);
$locBodega = Location::firstOrCreate(['name' => 'Bodega'], [
    'address' => '5a Avenida 10-50, Zona 1',
    'city' => 'Ciudad de Guatemala',
    'state' => 'Guatemala',
    'country' => 'GT',
    'currency' => 'GTQ',
]);

$depSistemas = Department::firstOrCreate(['name' => 'Sistemas'], [
    'company_id' => $empresaTV->id, 'location_id' => $locCentral->id, 'user_id' => $admin->id,
]);
$depProduccion = Department::firstOrCreate(['name' => 'Producción'], [
    'company_id' => $empresaTV->id, 'location_id' => $locEstudio->id, 'user_id' => $admin->id,
]);
$depDiseno = Department::firstOrCreate(['name' => 'Diseño'], [
    'company_id' => $empresaTV->id, 'location_id' => $locEdicion->id, 'user_id' => $admin->id,
]);
$depAdmin = Department::firstOrCreate(['name' => 'Administración'], [
    'company_id' => $empresaIglesia->id, 'location_id' => $locCentral->id, 'user_id' => $admin->id,
]);
$depComunicaciones = Department::firstOrCreate(['name' => 'Comunicaciones'], [
    'company_id' => $empresaFundacion->id, 'location_id' => $locRecepcion->id, 'user_id' => $admin->id,
]);

// ---------------------------------------------------------------------------
// Usuarios de ejemplo (contraseña para todos: VidaReal2026!)
// ---------------------------------------------------------------------------
$clave = Hash::make('VidaReal2026!');

$maria = usuarioEjemplo([
    'username' => 'mlopez', 'first_name' => 'María', 'last_name' => 'López',
    'email' => 'maria.lopez@vidareal.tv', 'password' => $clave, 'activated' => 1,
    'jobtitle' => 'Coordinadora de Medios', 'department_id' => $depProduccion->id,
    'company_id' => $empresaTV->id, 'location_id' => $locEstudio->id,
    'phone' => '5551-1001', 'locale' => 'es-MX',
]);
$carlos = usuarioEjemplo([
    'username' => 'cmendez', 'first_name' => 'Carlos', 'last_name' => 'Méndez',
    'email' => 'carlos.mendez@vidareal.tv', 'password' => $clave, 'activated' => 1,
    'jobtitle' => 'Técnico de Sistemas', 'department_id' => $depSistemas->id,
    'company_id' => $empresaTV->id, 'location_id' => $locCentral->id,
    'phone' => '5551-1002', 'locale' => 'es-MX',
]);
$ana = usuarioEjemplo([
    'username' => 'agarcia', 'first_name' => 'Ana', 'last_name' => 'García',
    'email' => 'ana.garcia@vidareal.tv', 'password' => $clave, 'activated' => 1,
    'jobtitle' => 'Diseñadora Gráfica', 'department_id' => $depDiseno->id,
    'company_id' => $empresaTV->id, 'location_id' => $locEdicion->id,
    'phone' => '5551-1003', 'locale' => 'es-MX',
]);
$jose = usuarioEjemplo([
    'username' => 'jramirez', 'first_name' => 'José', 'last_name' => 'Ramírez',
    'email' => 'jose.ramirez@vidareal.tv', 'password' => $clave, 'activated' => 1,
    'jobtitle' => 'Productor Audiovisual', 'department_id' => $depProduccion->id,
    'company_id' => $empresaTV->id, 'location_id' => $locEstudio->id,
    'phone' => '5551-1004', 'locale' => 'es-MX',
]);
$luisa = usuarioEjemplo([
    'username' => 'lfernandez', 'first_name' => 'Luisa', 'last_name' => 'Fernández',
    'email' => 'luisa.fernandez@vidareal.tv', 'password' => $clave, 'activated' => 1,
    'jobtitle' => 'Administradora', 'department_id' => $depAdmin->id,
    'company_id' => $empresaIglesia->id, 'location_id' => $locCentral->id,
    'phone' => '5551-1005', 'locale' => 'es-MX',
]);

// ---------------------------------------------------------------------------
// Fabricantes, proveedores y depreciaciones
// ---------------------------------------------------------------------------
$dell = Manufacturer::firstOrCreate(['name' => 'Dell']);
$hp = Manufacturer::firstOrCreate(['name' => 'HP']);
$apple = Manufacturer::firstOrCreate(['name' => 'Apple']);
$sony = Manufacturer::firstOrCreate(['name' => 'Sony']);
$cisco = Manufacturer::firstOrCreate(['name' => 'Cisco']);
$logitech = Manufacturer::firstOrCreate(['name' => 'Logitech']);
$samsung = Manufacturer::firstOrCreate(['name' => 'Samsung']);
$lenovo = Manufacturer::firstOrCreate(['name' => 'Lenovo']);

$provCompu = Supplier::firstOrCreate(['name' => 'CompuGuate'], ['email' => 'ventas@compuguate.com', 'phone' => '2222-3000']);
$provTecno = Supplier::firstOrCreate(['name' => 'TecnoSoluciones'], ['email' => 'ventas@tecnosoluciones.gt', 'phone' => '2222-3001']);
$provAudio = Supplier::firstOrCreate(['name' => 'AudioPro'], ['email' => 'ventas@audiopro.gt', 'phone' => '2222-3002']);
$provMac = Supplier::firstOrCreate(['name' => 'MacStore GT'], ['email' => 'ventas@macstore.gt', 'phone' => '2222-3003']);
$provDistri = Supplier::firstOrCreate(['name' => 'Distribuidora Central'], ['email' => 'ventas@districentral.gt', 'phone' => '2222-3004']);

$dep2 = Depreciation::firstOrCreate(['name' => '2 años'], ['months' => 24]);
$dep3 = Depreciation::firstOrCreate(['name' => '3 años'], ['months' => 36]);
$dep4 = Depreciation::firstOrCreate(['name' => '4 años'], ['months' => 48]);
$dep5 = Depreciation::firstOrCreate(['name' => '5 años'], ['months' => 60]);
$dep10 = Depreciation::firstOrCreate(['name' => '10 años'], ['months' => 120]);

// ---------------------------------------------------------------------------
// Categorías por tipo
// ---------------------------------------------------------------------------
$catLaptops = Category::firstOrCreate(['name' => 'Laptops', 'category_type' => 'asset'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catVideo = Category::firstOrCreate(['name' => 'Equipos de Video', 'category_type' => 'asset'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catRedes = Category::firstOrCreate(['name' => 'Redes', 'category_type' => 'asset'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catMonitores = Category::firstOrCreate(['name' => 'Monitores', 'category_type' => 'asset'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catImpresoras = Category::firstOrCreate(['name' => 'Impresoras', 'category_type' => 'asset'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catTablets = Category::firstOrCreate(['name' => 'Tablets', 'category_type' => 'asset'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);

$catPerifericos = Category::firstOrCreate(['name' => 'Periféricos', 'category_type' => 'accessory'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catAudio = Category::firstOrCreate(['name' => 'Audio', 'category_type' => 'accessory'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);

$catOficina = Category::firstOrCreate(['name' => 'Insumos de Oficina', 'category_type' => 'consumable'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catImpresion = Category::firstOrCreate(['name' => 'Insumos de Impresión', 'category_type' => 'consumable'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);

$catComponentes = Category::firstOrCreate(['name' => 'Componentes de PC', 'category_type' => 'component'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);
$catSoftware = Category::firstOrCreate(['name' => 'Software', 'category_type' => 'license'], ['use_default_eula' => 0, 'require_acceptance' => 0, 'checkin_email' => 0]);

// ---------------------------------------------------------------------------
// Modelos de equipo
// ---------------------------------------------------------------------------
$modDell = AssetModel::firstOrCreate(['name' => 'Latitude 5420'], [
    'model_number' => 'LAT-5420', 'category_id' => $catLaptops->id,
    'manufacturer_id' => $dell->id, 'depreciation_id' => $dep3->id,
]);
$modHP = AssetModel::firstOrCreate(['name' => 'EliteBook 840 G8'], [
    'model_number' => 'EB-840-G8', 'category_id' => $catLaptops->id,
    'manufacturer_id' => $hp->id, 'depreciation_id' => $dep3->id,
]);
$modMac = AssetModel::firstOrCreate(['name' => 'MacBook Air M2'], [
    'model_number' => 'MBA-M2', 'category_id' => $catLaptops->id,
    'manufacturer_id' => $apple->id, 'depreciation_id' => $dep4->id,
]);
$modSony = AssetModel::firstOrCreate(['name' => 'Alpha A7 III'], [
    'model_number' => 'A7-III', 'category_id' => $catVideo->id,
    'manufacturer_id' => $sony->id, 'depreciation_id' => $dep5->id,
]);
$modCisco = AssetModel::firstOrCreate(['name' => 'Catalyst 24 puertos'], [
    'model_number' => 'CBS250-24', 'category_id' => $catRedes->id,
    'manufacturer_id' => $cisco->id, 'depreciation_id' => $dep10->id,
]);
$modLenovo = AssetModel::firstOrCreate(['name' => 'ThinkPad E14 Gen 4'], [
    'model_number' => 'E14-G4', 'category_id' => $catLaptops->id,
    'manufacturer_id' => $lenovo->id, 'depreciation_id' => $dep3->id,
]);
$modProBook = AssetModel::firstOrCreate(['name' => 'ProBook 450 G9'], [
    'model_number' => 'PB450-G9', 'category_id' => $catLaptops->id,
    'manufacturer_id' => $hp->id, 'depreciation_id' => $dep3->id,
]);
$modMonitorDell = AssetModel::firstOrCreate(['name' => 'P2422H 24 pulgadas'], [
    'model_number' => 'P2422H', 'category_id' => $catMonitores->id,
    'manufacturer_id' => $dell->id, 'depreciation_id' => $dep5->id,
]);
$modImpresoraHP = AssetModel::firstOrCreate(['name' => 'LaserJet Pro M404dn'], [
    'model_number' => 'M404DN', 'category_id' => $catImpresoras->id,
    'manufacturer_id' => $hp->id, 'depreciation_id' => $dep5->id,
]);
$modTabletSamsung = AssetModel::firstOrCreate(['name' => 'Galaxy Tab S6 Lite'], [
    'model_number' => 'SM-P613', 'category_id' => $catTablets->id,
    'manufacturer_id' => $samsung->id, 'depreciation_id' => $dep3->id,
]);
$modLatitudeE7440 = AssetModel::firstOrCreate(['name' => 'Latitude E7440'], [
    'model_number' => 'LAT-E7440', 'category_id' => $catLaptops->id,
    'manufacturer_id' => $dell->id, 'depreciation_id' => $dep5->id,
]);

// ---------------------------------------------------------------------------
// Equipos
// ---------------------------------------------------------------------------
$equipos = [
    ['asset_tag' => 'VR-0001', 'serial' => 'DL5420-0001', 'name' => 'Laptop Dell Latitude 5420',
     'model_id' => $modDell->id, 'purchase_date' => '2025-03-10', 'purchase_cost' => 6500,
     'supplier_id' => $provCompu->id, 'company_id' => $empresaTV->id, 'location_id' => $locCentral->id,
     'warranty_months' => 36, 'notes' => 'Equipo asignado a coordinación de medios.'],
    ['asset_tag' => 'VR-0002', 'serial' => 'HP840-0002', 'name' => 'Laptop HP EliteBook 840 G8',
     'model_id' => $modHP->id, 'purchase_date' => '2025-05-22', 'purchase_cost' => 7200,
     'supplier_id' => $provTecno->id, 'company_id' => $empresaTV->id, 'location_id' => $locCentral->id,
     'warranty_months' => 36, 'notes' => 'Equipo de soporte técnico.'],
    ['asset_tag' => 'VR-0003', 'serial' => 'APPL-M2-0003', 'name' => 'MacBook Air M2',
     'model_id' => $modMac->id, 'purchase_date' => '2025-08-14', 'purchase_cost' => 9800,
     'supplier_id' => $provMac->id, 'company_id' => $empresaTV->id, 'location_id' => $locEdicion->id,
     'warranty_months' => 24, 'notes' => 'Equipo de diseño gráfico.'],
    ['asset_tag' => 'VR-0004', 'serial' => 'SONY-A7-0004', 'name' => 'Cámara Sony Alpha A7 III',
     'model_id' => $modSony->id, 'purchase_date' => '2024-11-05', 'purchase_cost' => 14500,
     'supplier_id' => $provAudio->id, 'company_id' => $empresaTV->id, 'location_id' => $locEstudio->id,
     'warranty_months' => 24, 'notes' => 'Cámara principal del estudio.'],
    ['asset_tag' => 'VR-0005', 'serial' => 'CISCO-24-0005', 'name' => 'Switch Cisco Catalyst 24 puertos',
     'model_id' => $modCisco->id, 'purchase_date' => '2024-06-18', 'purchase_cost' => 5100,
     'supplier_id' => $provDistri->id, 'company_id' => $empresaTV->id, 'location_id' => $locBodega->id,
     'warranty_months' => 60, 'notes' => 'Switch de red del edificio central.'],
    // Equipo en mantenimiento preventivo
    ['asset_tag' => 'VR-0006', 'serial' => 'LEN-E14-0006', 'name' => 'Laptop Lenovo ThinkPad E14',
     'model_id' => $modLenovo->id, 'purchase_date' => '2026-11-18', 'purchase_cost' => 6800,
     'supplier_id' => $provTecno->id, 'company_id' => $empresaTV->id, 'location_id' => $locCentral->id,
     'warranty_months' => 36, 'status_id' => 3, 'requestable' => 0,
     'notes' => 'Equipo en mantenimiento preventivo.'],
    // Equipo fuera para reparación
    ['asset_tag' => 'VR-0007', 'serial' => 'DELL-P2422-0007', 'name' => 'Monitor Dell P2422H 24 pulgadas',
     'model_id' => $modMonitorDell->id, 'purchase_date' => '2025-02-12', 'purchase_cost' => 1850,
     'supplier_id' => $provCompu->id, 'company_id' => $empresaTV->id, 'location_id' => $locEdicion->id,
     'warranty_months' => 36, 'status_id' => 3, 'requestable' => 0,
     'notes' => 'Monitor con falla de encendido, fuera para reparación.'],
    // Equipo archivado / obsoleto
    ['asset_tag' => 'VR-0008', 'serial' => 'HP-M404-0008', 'name' => 'Impresora HP LaserJet Pro (obsoleta)',
     'model_id' => $modImpresoraHP->id, 'purchase_date' => '2019-04-22', 'purchase_cost' => 3200,
     'supplier_id' => $provCompu->id, 'company_id' => $empresaTV->id, 'location_id' => $locBodega->id,
     'warranty_months' => 12, 'status_id' => 4, 'requestable' => 0,
     'notes' => 'Equipo obsoleto, archivado para baja.'],
    // Equipo dado de baja / donado
    ['asset_tag' => 'VR-0009', 'serial' => 'SAMS-TAB-0009', 'name' => 'Tablet Samsung Galaxy Tab S6 Lite (donada)',
     'model_id' => $modTabletSamsung->id, 'purchase_date' => '2025-07-08', 'purchase_cost' => 2900,
     'supplier_id' => $provDistri->id, 'company_id' => $empresaTV->id, 'location_id' => $locRecepcion->id,
     'warranty_months' => 12, 'status_id' => 5, 'requestable' => 0,
     'notes' => 'Tablet donada a una escuela, dada de baja del inventario.'],
    // Equipo disponible y solicitable
    ['asset_tag' => 'VR-0010', 'serial' => 'HP-PB450-0010', 'name' => 'Laptop HP ProBook 450 G9',
     'model_id' => $modProBook->id, 'purchase_date' => '2026-10-02', 'purchase_cost' => 7100,
     'supplier_id' => $provTecno->id, 'company_id' => $empresaTV->id, 'location_id' => $locBodega->id,
     'warranty_months' => 36, 'status_id' => 1, 'requestable' => 1,
     'notes' => 'Equipo disponible para solicitar.'],
];

$assets = [];
foreach ($equipos as $datos) {
    $assets[$datos['asset_tag']] = Asset::firstOrCreate(
        ['asset_tag' => $datos['asset_tag']],
        array_merge($datos, [
            'status_id' => isset($datos['status_id']) ? $datos['status_id'] : 1,
            'rtd_location_id' => $datos['location_id'],
            'requestable' => isset($datos['requestable']) ? $datos['requestable'] : 0,
        ])
    );
    // Recargar para que el modelo tenga todas las columnas originales antes
    // de asignarlo (evita un aviso del observador de Snipe-IT).
    $assets[$datos['asset_tag']] = Asset::find($assets[$datos['asset_tag']]->id);
}

// Asegura el estado de los equipos de ejemplo en cada sección.
foreach (['VR-0006' => 3, 'VR-0007' => 3, 'VR-0008' => 4, 'VR-0009' => 5, 'VR-0010' => 1] as $tag => $statusId) {
    Asset::where('asset_tag', $tag)->update(['status_id' => $statusId]);
}

// Ajusta nombre y notas de los equipos reutilizados para los nuevos estados.
Asset::where('asset_tag', 'VR-0006')->update([
    'notes' => 'Equipo en mantenimiento preventivo.',
]);
Asset::where('asset_tag', 'VR-0009')->update([
    'name' => 'Tablet Samsung Galaxy Tab S6 Lite (donada)',
    'notes' => 'Tablet donada a una escuela, dada de baja del inventario.',
]);
Asset::where('asset_tag', 'VR-0010')->update(['requestable' => 1]);

// Ejemplo de equipo eliminado (sección "Borrados")
$assetEliminado = Asset::withTrashed()->firstOrCreate(
    ['asset_tag' => 'VR-0011'],
    [
        'serial' => 'DELL-E7440-0011',
        'name' => 'Laptop Dell Latitude E7440 (obsoleta)',
        'model_id' => $modLatitudeE7440->id,
        'purchase_date' => '2017-05-10',
        'purchase_cost' => 5200,
        'supplier_id' => $provCompu->id,
        'company_id' => $empresaTV->id,
        'location_id' => $locBodega->id,
        'rtd_location_id' => $locBodega->id,
        'warranty_months' => 12,
        'status_id' => 4,
        'requestable' => 0,
        'notes' => 'Equipo dado de baja y eliminado del inventario activo.',
    ]
);
if (! $assetEliminado->trashed()) {
    $assetEliminado->delete();
}

// Fechas de auditoría: un equipo próximo a auditar y otro atrasado.
Asset::where('id', $assets['VR-0004']->id)->update([
    'next_audit_date' => '2026-12-20',
    'last_audit_date' => '2025-12-01',
]);
Asset::where('id', $assets['VR-0005']->id)->update([
    'next_audit_date' => '2026-11-01',
    'last_audit_date' => '2025-11-01',
]);
\Illuminate\Support\Facades\DB::table('settings')->update([
    'audit_warning_days' => 30,
    'qr_code' => 1,
    'labels_display_tag' => 1,
    'labels_display_serial' => 1,
    'labels_display_model' => 1,
    'labels_display_name' => 0,
    'labels_display_company_name' => 0,
    'alt_barcode_enabled' => 0,
    'labels_fontsize' => 9,
]);

// Solicitud de ejemplo para el equipo solicitable.
$solicitudExiste = CheckoutRequest::where('user_id', $maria->id)
    ->where('requestable_id', $assets['VR-0010']->id)
    ->where('requestable_type', Asset::class)
    ->exists();
if (! $solicitudExiste) {
    $solicitud = new CheckoutRequest();
    $solicitud->user_id = $maria->id;
    $solicitud->requestable_id = $assets['VR-0010']->id;
    $solicitud->requestable_type = Asset::class;
    $solicitud->quantity = 1;
    $solicitud->save();
}

// Asignaciones de equipos (solo si aún no están asignados)
if (! $assets['VR-0001']->assigned_to) {
    $assets['VR-0001']->checkOut($maria, $admin, Carbon::parse('2026-11-03'), Carbon::parse('2027-11-03'), 'Entrega de equipo de trabajo.');
}
if (! $assets['VR-0002']->assigned_to) {
    $assets['VR-0002']->checkOut($carlos, $admin, Carbon::parse('2026-10-15'), Carbon::parse('2027-10-15'), 'Equipo para soporte técnico.');
}
if (! $assets['VR-0003']->assigned_to) {
    $assets['VR-0003']->checkOut($ana, $admin, Carbon::parse('2026-09-01'), Carbon::parse('2027-09-01'), 'Equipo para diseño gráfico.');
}

// Los equipos asignados quedan en el estado "Asignado".
Asset::whereIn('asset_tag', ['VR-0001', 'VR-0002', 'VR-0003'])->update(['status_id' => 2]);

// ---------------------------------------------------------------------------
// Actas de entrega de ejemplo (DPI + firma digital)
// ---------------------------------------------------------------------------
$actasEjemplo = [
    ['asset' => $assets['VR-0001'], 'user' => $maria, 'dpi' => '2456789010101',
     'observations' => 'Se le asigna laptop con cargador para las actividades de coordinación de medios.'],
    ['asset' => $assets['VR-0002'], 'user' => $carlos, 'dpi' => '3012345670101',
     'observations' => 'Se le asigna laptop con cargador para soporte técnico y atención de incidencias.'],
    ['asset' => $assets['VR-0003'], 'user' => $ana, 'dpi' => '2898765430101',
     'observations' => 'Se le asigna laptop con cargador para diseño gráfico y edición de contenido.'],
];

foreach ($actasEjemplo as $datosActa) {
    $existeActa = AssetDeliveryAct::where('asset_id', $datosActa['asset']->id)
        ->where('user_id', $datosActa['user']->id)->exists();

    if ($existeActa) {
        continue;
    }

    $firma = firmaEjemplo($datosActa['user']->present()->fullName);
    if (! $firma) {
        continue;
    }

    AssetDeliveryAct::create([
        'asset_id' => $datosActa['asset']->id,
        'user_id' => $datosActa['user']->id,
        'created_by' => $admin->id,
        'receiver_name' => $datosActa['user']->present()->fullName,
        'receiver_dpi' => $datosActa['dpi'],
        'receiver_jobtitle' => $datosActa['user']->jobtitle,
        'receiver_department' => $datosActa['user']->department ? $datosActa['user']->department->name : null,
        'asset_tag' => $datosActa['asset']->asset_tag,
        'asset_name' => $datosActa['asset']->name,
        'model_name' => $datosActa['asset']->model ? $datosActa['asset']->model->name : null,
        'serial' => $datosActa['asset']->serial,
        'equipment_description' => $datosActa['asset']->name,
        'observations' => $datosActa['observations'],
        'signature' => $firma,
        'signed_at' => $datosActa['asset']->last_checkout ?: now(),
    ]);
}

// ---------------------------------------------------------------------------
// Licencias y puestos asignados
// ---------------------------------------------------------------------------
$licencias = [
    ['name' => 'Microsoft 365 Business', 'seats' => 10, 'purchase_cost' => 1200, 'expiration_date' => '2027-01-31',
     'supplier_id' => $provCompu->id, 'manufacturer_id' => null, 'assigned' => [$maria, $carlos, $ana, $jose, $luisa]],
    ['name' => 'Adobe Creative Cloud', 'seats' => 5, 'purchase_cost' => 3600, 'expiration_date' => '2027-03-31',
     'supplier_id' => $provTecno->id, 'manufacturer_id' => null, 'assigned' => [$ana, $jose]],
    ['name' => 'ESET Endpoint Antivirus', 'seats' => 10, 'purchase_cost' => 850, 'expiration_date' => '2027-06-30',
     'supplier_id' => $provTecno->id, 'manufacturer_id' => null, 'assigned' => [$maria, $carlos, $luisa]],
    ['name' => 'Zoom Pro', 'seats' => 5, 'purchase_cost' => 900, 'expiration_date' => '2027-02-28',
     'supplier_id' => $provDistri->id, 'manufacturer_id' => null, 'assigned' => [$jose, $maria]],
    ['name' => 'Windows 11 Pro', 'seats' => 5, 'purchase_cost' => 1500, 'expiration_date' => null,
     'supplier_id' => $provCompu->id, 'manufacturer_id' => null, 'assigned' => [$carlos]],
];

foreach ($licencias as $datos) {
    $asignados = $datos['assigned'];
    unset($datos['assigned']);

    $licencia = License::firstOrCreate(['name' => $datos['name']], array_merge($datos, [
        'category_id' => $catSoftware->id,
        'company_id' => $empresaTV->id,
        'depreciation_id' => $dep3->id,
        'purchase_date' => '2026-01-15',
        'maintained' => 0,
        'reassignable' => 1,
        'notes' => 'Licencia de ejemplo para pruebas.',
    ]));

    foreach ($asignados as $usuario) {
        $yaAsignado = $licencia->licenseseats()->where('assigned_to', $usuario->id)->exists();
        if (! $yaAsignado) {
            $puesto = $licencia->freeSeat();
            if ($puesto) {
                $puesto->assigned_to = $usuario->id;
                $puesto->user_id = $admin->id;
                $puesto->notes = 'Asignación de ejemplo';
                $puesto->save();
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Accesorios
// ---------------------------------------------------------------------------
$accesorios = [
    ['name' => 'Mouse inalámbrico Logitech M185', 'qty' => 10, 'purchase_cost' => 150,
     'category_id' => $catPerifericos->id, 'manufacturer_id' => $logitech->id, 'assigned' => [$maria, $ana, $luisa]],
    ['name' => 'Teclado USB HP', 'qty' => 10, 'purchase_cost' => 180,
     'category_id' => $catPerifericos->id, 'manufacturer_id' => $hp->id, 'assigned' => [$carlos, $jose]],
    ['name' => 'Audífonos Sony MDR-7506', 'qty' => 8, 'purchase_cost' => 950,
     'category_id' => $catAudio->id, 'manufacturer_id' => $sony->id, 'assigned' => [$jose, $ana]],
    ['name' => 'Hub USB-C 7 puertos', 'qty' => 5, 'purchase_cost' => 320,
     'category_id' => $catPerifericos->id, 'manufacturer_id' => $logitech->id, 'assigned' => [$ana]],
    ['name' => 'Webcam Logitech C920', 'qty' => 6, 'purchase_cost' => 650,
     'category_id' => $catPerifericos->id, 'manufacturer_id' => $logitech->id, 'assigned' => [$maria]],
];

foreach ($accesorios as $datos) {
    $asignados = $datos['assigned'];
    unset($datos['assigned']);

    $accesorio = Accessory::firstOrCreate(['name' => $datos['name']], array_merge($datos, [
        'company_id' => $empresaTV->id,
        'location_id' => $locCentral->id,
        'supplier_id' => $provCompu->id,
        'purchase_date' => '2026-02-10',
        'min_amt' => 2,
        'requestable' => 0,
        'notes' => 'Accesorio de ejemplo para pruebas.',
    ]));

    foreach ($asignados as $usuario) {
        $yaAsignado = $accesorio->users()->where('assigned_to', $usuario->id)->exists();
        if (! $yaAsignado) {
            $accesorio->users()->attach($usuario->id, [
                'user_id' => $admin->id,
                'note' => 'Entrega de ejemplo',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}

// ---------------------------------------------------------------------------
// Consumibles
// ---------------------------------------------------------------------------
$consumibles = [
    ['name' => 'Tóner Negro HP 26A', 'qty' => 20, 'purchase_cost' => 780,
     'category_id' => $catImpresion->id, 'manufacturer_id' => $hp->id, 'assigned' => [$carlos, $luisa]],
    ['name' => 'Resma de papel carta', 'qty' => 50, 'purchase_cost' => 45,
     'category_id' => $catOficina->id, 'manufacturer_id' => null, 'assigned' => [$maria, $ana, $jose]],
    ['name' => 'Cable HDMI 2 metros', 'qty' => 30, 'purchase_cost' => 75,
     'category_id' => $catOficina->id, 'manufacturer_id' => null, 'assigned' => [$jose, $carlos]],
    ['name' => 'Almohadillas de limpieza', 'qty' => 40, 'purchase_cost' => 25,
     'category_id' => $catOficina->id, 'manufacturer_id' => null, 'assigned' => [$ana]],
    ['name' => 'Pilas AA', 'qty' => 60, 'purchase_cost' => 12,
     'category_id' => $catOficina->id, 'manufacturer_id' => null, 'assigned' => [$jose, $maria]],
];

foreach ($consumibles as $datos) {
    $asignados = $datos['assigned'];
    unset($datos['assigned']);

    $consumible = Consumable::firstOrCreate(['name' => $datos['name']], array_merge($datos, [
        'company_id' => $empresaTV->id,
        'location_id' => $locBodega->id,
        'purchase_date' => '2026-02-15',
        'min_amt' => 5,
        'requestable' => 0,
        'notes' => 'Consumible de ejemplo para pruebas.',
    ]));

    foreach ($asignados as $usuario) {
        $yaAsignado = $consumible->users()->where('assigned_to', $usuario->id)->exists();
        if (! $yaAsignado) {
            $consumible->users()->attach($usuario->id, [
                'user_id' => $admin->id,
                'note' => 'Entrega de ejemplo',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}

// ---------------------------------------------------------------------------
// Componentes instalados en equipos
// ---------------------------------------------------------------------------
$componentes = [
    ['name' => 'Memoria RAM 8GB DDR4', 'qty' => 5, 'purchase_cost' => 450, 'serial' => 'RAM-8G-001',
     'category_id' => $catComponentes->id, 'assigned' => [['asset' => $assets['VR-0001'], 'qty' => 1], ['asset' => $assets['VR-0002'], 'qty' => 1]]],
    ['name' => 'SSD 512GB NVMe', 'qty' => 5, 'purchase_cost' => 800, 'serial' => 'SSD-512-002',
     'category_id' => $catComponentes->id, 'assigned' => [['asset' => $assets['VR-0002'], 'qty' => 1]]],
    ['name' => 'Fuente de poder 500W', 'qty' => 3, 'purchase_cost' => 550, 'serial' => 'PSU-500-003',
     'category_id' => $catComponentes->id, 'assigned' => []],
    ['name' => 'Tarjeta de red PCIe', 'qty' => 4, 'purchase_cost' => 300, 'serial' => 'NIC-PCIE-004',
     'category_id' => $catComponentes->id, 'assigned' => [['asset' => $assets['VR-0001'], 'qty' => 1]]],
    ['name' => 'Disco duro 1TB', 'qty' => 3, 'purchase_cost' => 600, 'serial' => 'HDD-1TB-005',
     'category_id' => $catComponentes->id, 'assigned' => []],
];

foreach ($componentes as $datos) {
    $instalados = $datos['assigned'];
    unset($datos['assigned']);

    $componente = Component::firstOrCreate(['name' => $datos['name']], array_merge($datos, [
        'company_id' => $empresaTV->id,
        'location_id' => $locCentral->id,
        'purchase_date' => '2026-01-20',
        'min_amt' => 1,
        'notes' => 'Componente de ejemplo para pruebas.',
    ]));

    foreach ($instalados as $instalacion) {
        $yaInstalado = $componente->assets()->where('asset_id', $instalacion['asset']->id)->exists();
        if (! $yaInstalado) {
            $componente->assets()->attach($instalacion['asset']->id, [
                'assigned_qty' => $instalacion['qty'],
                'user_id' => $admin->id,
                'note' => 'Instalado en el equipo',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}

// ---------------------------------------------------------------------------
// Mantenimientos
// ---------------------------------------------------------------------------
$mantenimientos = [
    ['asset' => $assets['VR-0001'], 'type' => 'maintenance', 'title' => 'Mantenimiento preventivo anual',
     'start' => '2026-09-10', 'end' => '2026-09-12', 'cost' => 350, 'warranty' => 0,
     'notes' => 'Limpieza interna y cambio de pasta térmica.'],
    ['asset' => $assets['VR-0002'], 'type' => 'repair', 'title' => 'Cambio de bisagra',
     'start' => '2026-11-20', 'end' => '2026-11-25', 'cost' => 480, 'warranty' => 0,
     'notes' => 'Bisagra reemplazada y equipo probado.'],
    ['asset' => $assets['VR-0003'], 'type' => 'maintenance', 'title' => 'Revisión de batería',
     'start' => '2026-10-05', 'end' => '2026-10-06', 'cost' => 0, 'warranty' => 1,
     'notes' => 'Revisión cubierta por garantía.'],
    ['asset' => $assets['VR-0004'], 'type' => 'maintenance', 'title' => 'Limpieza de sensor',
     'start' => '2026-11-28', 'end' => '2026-11-30', 'cost' => 250, 'warranty' => 0,
     'notes' => 'Sensor limpio y calibrado.'],
    ['asset' => $assets['VR-0005'], 'type' => 'configuration_change', 'title' => 'Actualización de firmware',
     'start' => '2026-08-15', 'end' => '2026-08-15', 'cost' => 0, 'warranty' => 1,
     'notes' => 'Actualización de firmware del switch.'],
    ['asset' => $assets['VR-0006'], 'type' => 'maintenance', 'title' => 'Mantenimiento preventivo',
     'start' => '2026-12-01', 'end' => null, 'cost' => 0, 'warranty' => 0,
     'notes' => 'Equipo en revisión preventiva.'],
    ['asset' => $assets['VR-0007'], 'type' => 'repair', 'title' => 'Reparación de encendido',
     'start' => '2026-11-29', 'end' => null, 'cost' => 300, 'warranty' => 0,
     'notes' => 'En espera de diagnóstico del monitor.'],
];

foreach ($mantenimientos as $datos) {
    $mantenimiento = AssetMaintenance::where('asset_id', $datos['asset']->id)
        ->where('title', $datos['title'])->first();

    if (! $mantenimiento) {
        $mantenimiento = new AssetMaintenance();
        $mantenimiento->asset_id = $datos['asset']->id;
        $mantenimiento->user_id = $admin->id;
    }

    $mantenimiento->supplier_id = $provTecno->id;
    $mantenimiento->asset_maintenance_type = $datos['type'];
    $mantenimiento->title = $datos['title'];
    $mantenimiento->is_warranty = $datos['warranty'];
    $mantenimiento->start_date = $datos['start'];
    $mantenimiento->completion_date = $datos['end'];
    $mantenimiento->cost = $datos['cost'];
    $mantenimiento->notes = $datos['notes'];
    $mantenimiento->save();
}

// ---------------------------------------------------------------------------
// Kits
// ---------------------------------------------------------------------------
$kitBienvenida = PredefinedKit::firstOrCreate(['name' => 'Kit de bienvenida']);
$kitBienvenida->accessories()->syncWithoutDetaching([
    Accessory::where('name', 'Mouse inalámbrico Logitech M185')->first()->id => ['quantity' => 1],
    Accessory::where('name', 'Teclado USB HP')->first()->id => ['quantity' => 1],
]);
$kitBienvenida->consumables()->syncWithoutDetaching([
    Consumable::where('name', 'Resma de papel carta')->first()->id => ['quantity' => 2],
]);

$kitEdicion = PredefinedKit::firstOrCreate(['name' => 'Kit de edición']);
$kitEdicion->licenses()->syncWithoutDetaching([
    License::where('name', 'Adobe Creative Cloud')->first()->id => ['quantity' => 1],
]);
$kitEdicion->models()->syncWithoutDetaching([
    $modMac->id => ['quantity' => 1],
]);

$kitStreaming = PredefinedKit::firstOrCreate(['name' => 'Kit de streaming']);
$kitStreaming->accessories()->syncWithoutDetaching([
    Accessory::where('name', 'Webcam Logitech C920')->first()->id => ['quantity' => 1],
    Accessory::where('name', 'Audífonos Sony MDR-7506')->first()->id => ['quantity' => 1],
]);
$kitStreaming->consumables()->syncWithoutDetaching([
    Consumable::where('name', 'Cable HDMI 2 metros')->first()->id => ['quantity' => 1],
]);

aviso('Datos de ejemplo creados correctamente.');
aviso('Usuarios nuevos: mlopez, cmendez, agarcia, jramirez, lfernandez');
aviso('Contraseña para todos: VidaReal2026!');

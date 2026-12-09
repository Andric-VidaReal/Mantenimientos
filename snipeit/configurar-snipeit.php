<?php

/**
 * Deja lista la configuración operativa de la instalación local de Snipe-IT:
 * roles, permisos, auditorías, doble factor, campo MAC, fechas de auditoría
 * y correo local (Mailpit).
 *
 * Ejecutar desde la carpeta snipeit con:
 *   C:\xampp\php\php.exe configurar-snipeit.php
 *
 * Es seguro volver a ejecutarlo: no duplica registros y solo completa lo que
 * falte. Pensado para correrse después de crear-datos-ejemplo.php.
 */

require __DIR__.'/app/vendor/autoload.php';
$app = require_once __DIR__.'/app/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Asset;
use App\Models\AssetModel;
use App\Models\CustomField;
use App\Models\CustomFieldset;
use App\Models\Group;
use App\Models\Setting;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

function aviso($texto)
{
    echo $texto.PHP_EOL;
}

/**
 * Escribe o reemplaza una clave en el archivo .env.
 */
function guardarEnv($ruta, $clave, $valor)
{
    $contenido = file_get_contents($ruta);
    $patron = '/^'.preg_quote($clave, '/').'=.*$/m';

    if (preg_match($patron, $contenido)) {
        $contenido = preg_replace($patron, $clave.'='.$valor, $contenido);
    } else {
        $contenido = rtrim($contenido).PHP_EOL.$clave.'='.$valor.PHP_EOL;
    }

    file_put_contents($ruta, $contenido);
}

// ---------------------------------------------------------------------------
// Usuario administrador para dejar registro de los cambios.
// ---------------------------------------------------------------------------
$admin = User::where('username', 'andric')->first()
    ?? User::where('username', 'admin')->first()
    ?? User::orderBy('id')->first();

if (! $admin) {
    aviso('No hay usuarios en la base. Ejecuta primero crear-datos-ejemplo.php.');
    exit(1);
}

Auth::guard('web')->setUser($admin);

// ---------------------------------------------------------------------------
// Grupos y permisos.
// ---------------------------------------------------------------------------
$roles = [
    'Superadmins' => [
        'superuser' => 1,
        'admin' => 1,
        'user' => 1,
    ],
    'Técnicos' => [
        'assets.view' => 1, 'assets.create' => 1, 'assets.edit' => 1,
        'assets.checkout' => 1, 'assets.checkin' => 1, 'assets.audit' => 1,
        'accessories.view' => 1, 'accessories.create' => 1, 'accessories.edit' => 1,
        'accessories.checkout' => 1, 'accessories.checkin' => 1,
        'consumables.view' => 1, 'consumables.create' => 1, 'consumables.edit' => 1,
        'consumables.checkout' => 1,
        'components.view' => 1, 'components.create' => 1, 'components.edit' => 1,
        'components.checkout' => 1, 'components.checkin' => 1,
        'licenses.view' => 1,
        'kits.view' => 1,
        'users.view' => 1,
        'models.view' => 1, 'categories.view' => 1, 'manufacturers.view' => 1,
        'suppliers.view' => 1, 'locations.view' => 1, 'companies.view' => 1,
        'statuslabels.view' => 1, 'departments.view' => 1,
        'reports.view' => 1,
        'self.two_factor' => 1,
    ],
    'Almacén' => [
        'assets.view' => 1, 'assets.create' => 1, 'assets.edit' => 1,
        'assets.checkout' => 1, 'assets.checkin' => 1,
        'accessories.view' => 1, 'accessories.create' => 1, 'accessories.edit' => 1,
        'accessories.checkout' => 1, 'accessories.checkin' => 1,
        'consumables.view' => 1, 'consumables.create' => 1, 'consumables.edit' => 1,
        'consumables.checkout' => 1,
        'components.view' => 1, 'components.create' => 1, 'components.edit' => 1,
        'components.checkout' => 1, 'components.checkin' => 1,
        'licenses.view' => 1, 'licenses.checkout' => 1,
        'kits.view' => 1,
        'users.view' => 1,
        'models.view' => 1, 'categories.view' => 1, 'manufacturers.view' => 1,
        'suppliers.view' => 1, 'locations.view' => 1, 'companies.view' => 1,
        'statuslabels.view' => 1, 'departments.view' => 1,
        'self.two_factor' => 1,
    ],
    'Colaboradores' => [
        'self.two_factor' => 1,
        'self.checkout_assets' => 1,
        'assets.view.requestable' => 1,
    ],
    'Consulta' => [
        'assets.view' => 1, 'users.view' => 1, 'licenses.view' => 1,
        'accessories.view' => 1, 'consumables.view' => 1, 'components.view' => 1,
        'kits.view' => 1, 'models.view' => 1, 'categories.view' => 1,
        'manufacturers.view' => 1, 'suppliers.view' => 1, 'locations.view' => 1,
        'companies.view' => 1, 'statuslabels.view' => 1, 'departments.view' => 1,
        'depreciations.view' => 1, 'reports.view' => 1,
        'self.two_factor' => 1,
    ],
];

$grupos = [];

foreach ($roles as $nombre => $permisos) {
    $grupo = Group::where('name', $nombre)->first();

    if (! $grupo) {
        $grupo = new Group();
        $grupo->name = $nombre;
        aviso("Grupo creado: $nombre");
    } else {
        aviso("Grupo actualizado: $nombre");
    }

    $grupo->permissions = json_encode($permisos);
    $grupo->save();
    $grupos[$nombre] = $grupo;
}

// ---------------------------------------------------------------------------
// Asignación de los usuarios de ejemplo a su rol.
// ---------------------------------------------------------------------------
$asignaciones = [
    'admin' => 'Superadmins',
    'andric' => 'Superadmins',
    'mlopez' => 'Colaboradores',
    'cmendez' => 'Técnicos',
    'agarcia' => 'Colaboradores',
    'jramirez' => 'Colaboradores',
    'lfernandez' => 'Consulta',
];

foreach ($asignaciones as $usuarioNombre => $grupoNombre) {
    $usuario = User::where('username', $usuarioNombre)->first();

    if (! $usuario) {
        aviso("Usuario no encontrado, se omite: $usuarioNombre");
        continue;
    }

    if ($usuario->groups()->where('permission_groups.id', $grupos[$grupoNombre]->id)->exists()) {
        aviso("Ya tenía el rol: $usuarioNombre -> $grupoNombre");
        continue;
    }

    $usuario->groups()->attach($grupos[$grupoNombre]->id);
    aviso("Rol asignado: $usuarioNombre -> $grupoNombre");
}

// ---------------------------------------------------------------------------
// Ajustes de auditoría, alertas y doble factor.
// ---------------------------------------------------------------------------
$ajustes = Setting::getSettings();
$ajustes->audit_interval = 12;
$ajustes->audit_warning_days = 30;
$ajustes->alerts_enabled = 1;
$ajustes->two_factor_enabled = 1;
$ajustes->date_display_format = 'd/m/Y';
$ajustes->locale = 'es-ES';

if (! $ajustes->alert_email) {
    $ajustes->alert_email = $admin->email;
}

$ajustes->save();
aviso('Ajustes: idioma español, auditoría cada 12 meses, aviso 30 días antes, alertas y 2FA opcional.');

// Unifica el idioma de todos los usuarios en español de España (es-ES).
foreach (User::where('locale', '<>', 'es-ES')->orWhereNull('locale')->get() as $usuario) {
    $usuario->locale = 'es-ES';
    $usuario->save();
    aviso("Idioma actualizado: {$usuario->username} -> es-ES");
}

// ---------------------------------------------------------------------------
// Campo personalizado de MAC (solo equipos conectados a red).
// ---------------------------------------------------------------------------
$fieldset = CustomFieldset::whereIn('name', ['Asset with MAC Address', 'Equipos con MAC'])->first();

if (! $fieldset) {
    $fieldset = new CustomFieldset();
    $fieldset->name = 'Equipos con MAC';
    $fieldset->save();
    aviso('Conjunto de campos creado: Equipos con MAC');
} elseif ($fieldset->name !== 'Equipos con MAC') {
    $fieldset->name = 'Equipos con MAC';
    $fieldset->save();
    aviso('Conjunto de campos renombrado: Equipos con MAC');
}

$campoMac = CustomField::whereIn('name', ['MAC Address', 'Dirección MAC'])->first();

if (! $campoMac) {
    $campoMac = new CustomField();
    $campoMac->name = 'Dirección MAC';
    $campoMac->element = 'text';
    $campoMac->format = 'regex:/^[a-fA-F0-9]{2}:[a-fA-F0-9]{2}:[a-fA-F0-9]{2}:[a-fA-F0-9]{2}:[a-fA-F0-9]{2}:[a-fA-F0-9]{2}$/';
    $campoMac->user_id = $admin->id;
    $campoMac->save();
    aviso('Campo creado: Dirección MAC');
} elseif ($campoMac->name !== 'Dirección MAC') {
    $campoMac->name = 'Dirección MAC';
    $campoMac->save();
    aviso('Campo renombrado: Dirección MAC');
}

if (! DB::table('custom_field_custom_fieldset')
    ->where('custom_fieldset_id', $fieldset->id)
    ->where('custom_field_id', $campoMac->id)
    ->exists()) {
    $fieldset->fields()->attach($campoMac->id, ['required' => 0, 'order' => 1]);
    aviso('Campo MAC agregado al conjunto.');
}

$excluidas = ['monitores', 'monitor'];
$conMac = 0;
$sinCambios = 0;

foreach (AssetModel::with('category')->get() as $modelo) {
    $categoria = $modelo->category ? mb_strtolower($modelo->category->name) : '';

    if (in_array($categoria, $excluidas)) {
        continue;
    }

    if ($modelo->fieldset_id === null) {
        $modelo->fieldset_id = $fieldset->id;
        $modelo->saveQuietly();
        $conMac++;
    } elseif ((int) $modelo->fieldset_id === (int) $fieldset->id) {
        $sinCambios++;
    }
}

aviso("Modelos con campo MAC: $conMac nuevos, $sinCambios ya lo tenían.");

// ---------------------------------------------------------------------------
// Fecha de próxima auditoría para los equipos que no la tengan.
// ---------------------------------------------------------------------------
$intervalo = (int) $ajustes->audit_interval ?: 12;
$auditorias = 0;

foreach (Asset::whereNull('next_audit_date')->orderBy('id')->get() as $equipo) {
    $base = $equipo->purchase_date ? Carbon::parse($equipo->purchase_date) : Carbon::now();
    $equipo->next_audit_date = $base->copy()->addMonthsNoOverflow($intervalo)->toDateString();
    $equipo->saveQuietly();
    aviso("Auditoría programada: {$equipo->asset_tag} -> {$equipo->next_audit_date}");
    $auditorias++;
}

aviso("Equipos con auditoría programada: $auditorias.");

// ---------------------------------------------------------------------------
// Correo local (Mailpit). No toca una configuración SMTP ya definida.
// ---------------------------------------------------------------------------
$env = __DIR__.'/app/.env';

if (file_exists($env)) {
    $contenido = file_get_contents($env);

    if (preg_match('/^MAIL_DRIVER=log\s*$/m', $contenido)) {
        guardarEnv($env, 'MAIL_DRIVER', 'smtp');
        guardarEnv($env, 'MAIL_HOST', '127.0.0.1');
        guardarEnv($env, 'MAIL_PORT', '1025');
        guardarEnv($env, 'MAIL_ENCRYPTION', 'null');
        aviso('Correo local configurado: Mailpit en http://localhost:8025 (reinicia Snipe-IT).');
    } else {
        aviso('Correo: se conserva la configuración existente del .env.');
    }
}

// ---------------------------------------------------------------------------
// Comprobación final.
// ---------------------------------------------------------------------------
$sinGrupo = User::doesntHave('groups')->count();

aviso('');
aviso('Configuración aplicada.');
aviso('Usuarios sin grupo: '.$sinGrupo);
aviso('Recuerda: la tarea SnipeIT Scheduler y Mailpit se inician con iniciar-snipeit.bat.');

<?php

return [

    'update' => [
        'error'                 => 'Ha ocurrido un error al actualizar. ',
        'success'               => 'Parámetros actualizados correctamente.',
    ],
    'backup' => [
        'delete_confirm'        => 'Está seguro que desea eliminar este archivo de respaldo? Esta acción no puede ser revertida. ',
        'file_deleted'          => 'El archivo de respaldo fue eliminado satisfactoriamente. ',
        'generated'             => 'Un nuevo archivo de respaldo fue creado satisfactoriamente.',
        'file_not_found'        => 'El archivo de respaldo no se ha encontrado en el servidor.',
        'restore_warning'       => 'Sí, restaurar. Reconozco que esto sobrescribirá todos los datos existentes en la base de datos y cerrará la sesión de todos los usuarios actuales (incluido yo).',
        'restore_confirm'       => '¿Seguro que desea restaurar su base de datos desde :filename?'
    ],
    'purge' => [
        'error'     => 'Ha ocurrido un error mientras se realizaba el purgado. ',
        'validation_failed'     => 'Su confirmación de purga es incorrecta. Por favor, escriba la palabra "DELETE" en el cuadro de confirmación.',
        'success'               => 'Registros eliminados correctamente purgados.',
    ],
    'mail' => [
        'sending' => 'Enviando correo de prueba...',
        'success' => '¡Correo enviado!',
        'error' => 'No se pudo enviar el correo.',
        'additional' => 'No se proporcionó ningún mensaje de error adicional. Revise su configuración de correo y el registro de la aplicación.'
    ],
    'ldap' => [
        'testing' => 'Probando conexión, enlace y consulta LDAP...',
        '500' => 'Error 500 del servidor. Consulte los registros del servidor para más información.',
        'error' => 'Algo salió mal :(',
        'sync_success' => 'Muestra de 10 usuarios devueltos por el servidor LDAP según su configuración:',
        'testing_authentication' => 'Probando autenticación LDAP...',
        'authentication_success' => '¡Usuario autenticado correctamente contra LDAP!'
    ],
    'slack' => [
        'sending' => 'Enviando mensaje de prueba a Slack...',
        'success_pt1' => '¡Correcto! Revise el ',
        'success_pt2' => ' canal para su mensaje de prueba y asegúrese de pulsar GUARDAR abajo para almacenar su configuración.',
        '500' => 'Error 500 del servidor.',
        'error' => 'Algo salió mal.',
    ]
];

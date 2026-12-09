<?php

return array(

    'does_not_exist' => 'Ubicación no existente.',
    'assoc_users'	 => 'Esta ubicación está asignada al menos a un usuario y no puede ser eliminada. ',
    'assoc_assets'	 => 'Esta ubicación se encuentra actualmente asociada con al menos un activo y no puede eliminarse. Actualice sus activos para que no hagan referencia a esta ubicación e inténtelo de nuevo. ',
    'assoc_child_loc'	 => 'Esta ubicación está asociada con al menos una ubicación hija y no puede eliminarse. Actualice sus ubicaciones para que no hagan referencia a esta ubicación e inténtelo de nuevo. ',


    'create' => array(
        'error'   => 'Ubicación no creada, Intentalo de nuevo.',
        'success' => 'Ubicación creada.'
    ),

    'update' => array(
        'error'   => 'Ubicación no actualizada, Intentalo de nuevo',
        'success' => 'Ubicación actualizada.'
    ),

    'delete' => array(
        'confirm'   	=> '¿Está seguro que desea eliminar esta ubicación?',
        'error'   => 'Ubicación no eliminada por un problema. Intentalo de nuevo.',
        'success' => 'Ubicación eliminada.'
    )

);

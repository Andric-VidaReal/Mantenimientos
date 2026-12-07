<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Acta de entrega firmada digitalmente al asignar un equipo a un usuario.
 */
class AssetDeliveryAct extends Model
{
    protected $table = 'asset_delivery_acts';

    protected $fillable = [
        'asset_id',
        'user_id',
        'created_by',
        'receiver_name',
        'receiver_dpi',
        'receiver_jobtitle',
        'receiver_department',
        'asset_tag',
        'asset_name',
        'model_name',
        'serial',
        'equipment_description',
        'observations',
        'signature',
        'signed_at',
    ];

    protected $dates = [
        'signed_at',
        'created_at',
        'updated_at',
    ];

    public function asset()
    {
        return $this->belongsTo(Asset::class, 'asset_id');
    }

    public function receiver()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Nombre de archivo seguro para el PDF.
     *
     * @return string
     */
    public function pdfFilename()
    {
        $nombre = trim($this->receiver_name.' - '.$this->asset_tag);
        $nombre = \Illuminate\Support\Str::ascii($nombre);
        $nombre = preg_replace('/[^A-Za-z0-9 _-]/', '', $nombre);
        $nombre = preg_replace('/\s+/', ' ', $nombre);

        return ($nombre !== '' ? $nombre : 'Acta de entrega').'.pdf';
    }
}

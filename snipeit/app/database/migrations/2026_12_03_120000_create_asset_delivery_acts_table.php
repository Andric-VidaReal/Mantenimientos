<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateAssetDeliveryActsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('asset_delivery_acts', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('asset_id')->index();
            $table->unsignedInteger('user_id')->nullable()->index();
            $table->unsignedInteger('created_by')->nullable();

            // Datos copiados al momento de la entrega, para que el acta
            // conserve la información aunque el equipo o el usuario cambien.
            $table->string('receiver_name');
            $table->string('receiver_dpi', 20);
            $table->string('receiver_jobtitle')->nullable();
            $table->string('receiver_department')->nullable();
            $table->string('asset_tag')->nullable();
            $table->string('asset_name')->nullable();
            $table->string('model_name')->nullable();
            $table->string('serial')->nullable();
            $table->text('equipment_description')->nullable();
            $table->text('observations')->nullable();
            $table->longText('signature');
            $table->dateTime('signed_at');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('asset_delivery_acts');
    }
}

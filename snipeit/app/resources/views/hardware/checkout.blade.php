@extends('layouts/default')

{{-- Page title --}}
@section('title')
    {{ trans('admin/hardware/general.checkout') }}
    @parent
@stop

{{-- Page content --}}
@section('content')

    <style>

        .input-group {
            padding-left: 0px !important;
        }

        .delivery-act-section {
            margin: 10px 0 22px 0;
            padding: 16px 4px 6px 4px;
            border-top: 3px solid #2c3e50;
            background: #f8fafc;
        }

        .delivery-act-heading {
            padding: 0 15px 6px 15px;
        }

        .delivery-act-heading h3 {
            margin: 0 0 6px 0;
            font-size: 18px;
            color: #1f3a5f;
        }

        .delivery-act-heading .help-block {
            margin-bottom: 8px;
        }

        .signature-pad-wrap {
            position: relative;
            width: 100%;
            border: 2px dashed #9fb3c8;
            border-radius: 6px;
            background: #ffffff;
            overflow: hidden;
        }

        #signature-pad {
            display: block;
            width: 100%;
            height: 170px;
            touch-action: none;
            cursor: crosshair;
        }

        .signature-placeholder {
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            color: #9fb3c8;
            font-size: 15px;
            pointer-events: none;
            user-select: none;
        }

        .signature-actions {
            margin-top: 8px;
        }

        .signature-error {
            margin-top: 10px;
            margin-bottom: 0;
        }

        @media (max-width: 767px) {
            .delivery-act-section {
                margin-left: -10px;
                margin-right: -10px;
                padding-left: 10px;
                padding-right: 10px;
            }

            .delivery-act-heading {
                padding-left: 0;
                padding-right: 0;
            }

            #signature-pad {
                height: 185px;
            }

            .signature-actions .btn {
                width: 100%;
                margin-bottom: 6px;
            }
        }
    </style>

    <div class="row">
        <!-- left column -->
        <div class="col-md-7">
            <div class="box box-default">
                <form class="form-horizontal" method="post" action="" autocomplete="off">
                    <div class="box-header with-border">
                        <h2 class="box-title"> {{ trans('admin/hardware/form.tag') }} {{ $asset->asset_tag }}</h2>
                    </div>
                    <div class="box-body">
                    {{csrf_field()}}
                    <!-- AssetModel name -->
                        <div class="form-group">
                            {{ Form::label('model', trans('admin/hardware/form.model'), array('class' => 'col-md-3 control-label')) }}
                            <div class="col-md-8">
                                <p class="form-control-static">
                                    @if (($asset->model) && ($asset->model->name))
                                        {{ $asset->model->name }}

                                    @else
                                        <span class="text-danger text-bold">
                  <i class="fas fa-exclamation-triangle"></i> ¡El modelo de este equipo no es válido!
                  El equipo <a href="{{ route('hardware.edit', $asset->id) }}">debe editarse</a> para corregirlo antes de intentar devolverlo o asignarlo.</span>
                                    @endif
                                </p>
                            </div>
                        </div>

                        <!-- Asset Name -->
                        <div class="form-group {{ $errors->has('name') ? 'error' : '' }}">
                            {{ Form::label('name', trans('admin/hardware/form.name'), array('class' => 'col-md-3 control-label')) }}
                            <div class="col-md-8">
                                <input class="form-control" type="text" name="name" id="name" value="{{ old('name', $asset->name) }}" tabindex="1">
                                {!! $errors->first('name', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                            </div>
                        </div>

                        <!-- Status -->
                        <div class="form-group {{ $errors->has('status_id') ? 'error' : '' }}">
                            {{ Form::label('status_id', trans('admin/hardware/form.status'), array('class' => 'col-md-3 control-label')) }}
                            <div class="col-md-7 required">
                                {{ Form::select('status_id', $statusLabel_list, $asset->status_id, array('class'=>'select2', 'style'=>'width:100%','', 'aria-label'=>'status_id')) }}
                                {!! $errors->first('status_id', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                            </div>
                        </div>

                    @include ('partials.forms.checkout-selector', ['user_select' => 'true','asset_select' => 'true', 'location_select' => 'true'])

                    @include ('partials.forms.edit.user-select', ['translated_name' => trans('general.user'), 'fieldname' => 'assigned_user', 'required'=>'true'])

                    <!-- We have to pass unselect here so that we don't default to the asset that's being checked out. We want that asset to be pre-selected everywhere else. -->
                    @include ('partials.forms.edit.asset-select', ['translated_name' => trans('general.asset'), 'fieldname' => 'assigned_asset', 'unselect' => 'true', 'style' => 'display:none;', 'required'=>'true'])

                    @include ('partials.forms.edit.location-select', ['translated_name' => trans('general.location'), 'fieldname' => 'assigned_location', 'style' => 'display:none;', 'required'=>'true'])



                    <!-- Checkout/Checkin Date -->
                        <div class="form-group {{ $errors->has('checkout_at') ? 'error' : '' }}">
                            {{ Form::label('checkout_at', trans('admin/hardware/form.checkout_date'), array('class' => 'col-md-3 control-label')) }}
                            <div class="col-md-8">
                                <div class="input-group date col-md-7" data-provide="datepicker" data-date-format="yyyy-mm-dd" data-date-end-date="0d" data-date-clear-btn="true">
                                    <input type="text" class="form-control" placeholder="{{ trans('general.select_date') }}" name="checkout_at" id="checkout_at" value="{{ old('checkout_at', date('Y-m-d')) }}">
                                    <span class="input-group-addon"><i class="fas fa-calendar" aria-hidden="true"></i></span>
                                </div>
                                {!! $errors->first('checkout_at', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                            </div>
                        </div>

                        <!-- Expected Checkin Date -->
                        <div class="form-group {{ $errors->has('expected_checkin') ? 'error' : '' }}">
                            {{ Form::label('expected_checkin', trans('admin/hardware/form.expected_checkin'), array('class' => 'col-md-3 control-label')) }}
                            <div class="col-md-8">
                                <div class="input-group date col-md-7" data-provide="datepicker" data-date-format="yyyy-mm-dd" data-date-start-date="0d" data-date-clear-btn="true">
                                    <input type="text" class="form-control" placeholder="{{ trans('general.select_date') }}" name="expected_checkin" id="expected_checkin" value="{{ old('expected_checkin') }}">
                                    <span class="input-group-addon"><i class="fas fa-calendar" aria-hidden="true"></i></span>
                                </div>
                                {!! $errors->first('expected_checkin', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                            </div>
                        </div>

                        <!-- Note -->
                        <div class="form-group {{ $errors->has('note') ? 'error' : '' }}">
                            {{ Form::label('note', trans('admin/hardware/form.notes'), array('class' => 'col-md-3 control-label')) }}
                            <div class="col-md-8">
                                <textarea class="col-md-6 form-control" id="note" name="note">{{ old('note', $asset->note) }}</textarea>
                                {!! $errors->first('note', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                            </div>
                        </div>

                        <!-- Acta de entrega -->
                        <div id="delivery_act_section" class="delivery-act-section">
                            <div class="delivery-act-heading">
                                <h3><i class="fas fa-file-signature" aria-hidden="true"></i> Acta de entrega</h3>
                                <p class="help-block">
                                    Al asignar el equipo a una persona se genera un acta en PDF con su nombre, DPI y firma.
                                    La firma se puede dibujar con el mouse, el dedo o un lápiz digital.
                                    Los campos marcados con <span class="text-danger" style="font-weight: 700;">*</span> son obligatorios.
                                </p>
                            </div>

                            <div class="form-group {{ $errors->has('receiver_name') ? 'error' : '' }}">
                                {{ Form::label('receiver_name', 'Nombre de quien recibe *', array('class' => 'col-md-3 control-label')) }}
                                <div class="col-md-8">
                                    <input class="form-control" type="text" name="receiver_name" id="receiver_name"
                                           value="{{ old('receiver_name') }}" placeholder="Nombre completo del colaborador" autocomplete="off">
                                    {!! $errors->first('receiver_name', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                                </div>
                            </div>

                            <div class="form-group {{ $errors->has('receiver_jobtitle') ? 'error' : '' }}">
                                {{ Form::label('receiver_jobtitle', 'Puesto *', array('class' => 'col-md-3 control-label')) }}
                                <div class="col-md-8">
                                    <input class="form-control" type="text" name="receiver_jobtitle" id="receiver_jobtitle"
                                           value="{{ old('receiver_jobtitle') }}" placeholder="Puesto del colaborador" autocomplete="off">
                                    {!! $errors->first('receiver_jobtitle', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                                </div>
                            </div>

                            <div class="form-group {{ $errors->has('receiver_dpi') ? 'error' : '' }}">
                                {{ Form::label('receiver_dpi', 'DPI *', array('class' => 'col-md-3 control-label')) }}
                                <div class="col-md-8">
                                    <input class="form-control" type="text" name="receiver_dpi" id="receiver_dpi"
                                           value="{{ old('receiver_dpi') }}" placeholder="13 dígitos" inputmode="numeric"
                                           maxlength="13" pattern="[0-9]{13}" autocomplete="off">
                                    {!! $errors->first('receiver_dpi', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                                </div>
                            </div>

                            <div class="form-group {{ $errors->has('signature') ? 'error' : '' }}">
                                <label class="col-md-3 control-label">Firma digital *</label>
                                <div class="col-md-8">
                                    <div class="signature-pad-wrap">
                                        <canvas id="signature-pad" aria-label="Firma digital"></canvas>
                                        <span class="signature-placeholder" id="signature-placeholder">Firme aquí</span>
                                    </div>
                                    <div class="signature-actions">
                                        <button type="button" class="btn btn-sm btn-default" id="clear-signature">
                                            <i class="fas fa-eraser" aria-hidden="true"></i> Limpiar firma
                                        </button>
                                        <span class="text-muted small">Firme dentro del recuadro.</span>
                                    </div>
                                    <input type="hidden" name="signature" id="signature" value="{{ old('signature') }}">
                                    {!! $errors->first('signature', '<span class="alert-msg" aria-hidden="true"><i class="fas fa-times" aria-hidden="true"></i> :message</span>') !!}
                                    <div class="alert alert-warning signature-error" id="signature-error" style="display:none;">
                                        <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
                                        Falta la firma de quien recibe el equipo.
                                    </div>
                                </div>
                            </div>
                        </div>

                        @if ($asset->requireAcceptance() || $asset->getEula() || ($snipeSettings->slack_endpoint!=''))
                            <div class="form-group notification-callout">
                                <div class="col-md-8 col-md-offset-3">
                                    <div class="callout callout-info">

                                        @if ($asset->requireAcceptance())
                                            <i class="far fa-envelope" aria-hidden="true"></i>
                                            {{ trans('admin/categories/general.required_acceptance') }}
                                            <br>
                                        @endif

                                        @if ($asset->getEula())
                                            <i class="far fa-envelope" aria-hidden="true"></i>
                                            {{ trans('admin/categories/general.required_eula') }}
                                            <br>
                                        @endif

                                        @if ($snipeSettings->slack_endpoint!='')
                                            <i class="fab fa-slack" aria-hidden="true"></i>
                                            {{ trans('general.slack_msg_note')}}
                                        @endif
                                    </div>
                                </div>
                            </div>
                        @endif

                    </div> <!--/.box-body-->
                    <div class="box-footer">
                        <a class="btn btn-link" href="{{ URL::previous() }}"> {{ trans('button.cancel') }}</a>
                        <button type="submit" class="btn btn-primary pull-right"><i class="fas fa-check icon-white" aria-hidden="true"></i> {{ trans('general.checkout') }}</button>
                    </div>
                </form>
            </div>
        </div> <!--/.col-md-7-->

        <!-- right column -->
        <div class="col-md-5" id="current_assets_box" style="display:none;">
            <div class="box box-primary">
                <div class="box-header with-border">
                    <h2 class="box-title">{{ trans('admin/users/general.current_assets') }}</h2>
                </div>
                <div class="box-body">
                    <div id="current_assets_content">
                    </div>
                </div>
            </div>
        </div>
    </div>
@stop

@section('moar_scripts')
    @include('partials/assets-assigned')

    <script nonce="{{ csrf_token() }}">
        (function () {
            var section = document.getElementById('delivery_act_section');
            var canvas = document.getElementById('signature-pad');
            var placeholder = document.getElementById('signature-placeholder');
            var signatureInput = document.getElementById('signature');
            var errorBox = document.getElementById('signature-error');
            var form = canvas ? canvas.closest('form') : null;

            if (!section || !canvas || !form) {
                return;
            }

            // Resolución interna fija: se adapta al ancho disponible sin perder nitidez.
            canvas.width = 900;
            canvas.height = 260;
            var ctx = canvas.getContext('2d');
            var drawing = false;
            var hasSignature = false;
            var lastX = 0;
            var lastY = 0;

            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#1f3a5f';

            function isUserCheckout() {
                var selected = document.querySelector('input[name="checkout_to_type"]:checked');
                return selected && selected.value === 'user';
            }

            var receiverNameInput = document.getElementById('receiver_name');
            var receiverJobtitleInput = document.getElementById('receiver_jobtitle');
            var receiverDpiInput = document.getElementById('receiver_dpi');

            function toggleSection() {
                var userCheckout = isUserCheckout();
                section.style.display = userCheckout ? '' : 'none';
                [receiverNameInput, receiverJobtitleInput, receiverDpiInput].forEach(function (input) {
                    if (input) {
                        input.required = userCheckout;
                    }
                });
                if (!userCheckout) {
                    errorBox.style.display = 'none';
                }
            }

            var assignedStatusId = @json($assignedStatusId ?? null);
            var statusSelect = document.querySelector('select[name="status_id"]');
            var originalStatusId = statusSelect ? statusSelect.value : null;

            // Al asignar a una persona, sugiere el estado "Asignado".
            function syncStatusWithTarget() {
                if (!statusSelect) {
                    return;
                }

                if (isUserCheckout() && assignedStatusId) {
                    statusSelect.value = String(assignedStatusId);
                } else if (originalStatusId) {
                    statusSelect.value = originalStatusId;
                }

                if (window.jQuery) {
                    window.jQuery(statusSelect).trigger('change.select2');
                }
            }

            function pointerPosition(event) {
                var rect = canvas.getBoundingClientRect();
                return {
                    x: (event.clientX - rect.left) * (canvas.width / rect.width),
                    y: (event.clientY - rect.top) * (canvas.height / rect.height)
                };
            }

            function startDrawing(event) {
                if (!isUserCheckout()) {
                    return;
                }

                event.preventDefault();
                drawing = true;
                var pos = pointerPosition(event);
                lastX = pos.x;
                lastY = pos.y;

                if (canvas.setPointerCapture) {
                    try {
                        canvas.setPointerCapture(event.pointerId);
                    } catch (error) {
                        // Algunos navegadores no permiten capturar un puntero sintético.
                    }
                }

                ctx.beginPath();
                ctx.moveTo(lastX, lastY);
                ctx.lineTo(lastX + 0.1, lastY + 0.1);
                ctx.stroke();
            }

            function draw(event) {
                if (!drawing) {
                    return;
                }

                event.preventDefault();
                var pos = pointerPosition(event);
                ctx.beginPath();
                ctx.moveTo(lastX, lastY);
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
                lastX = pos.x;
                lastY = pos.y;
                hasSignature = true;
                placeholder.style.display = 'none';
                errorBox.style.display = 'none';
            }

            function stopDrawing() {
                drawing = false;
            }

            function clearSignature() {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                hasSignature = false;
                signatureInput.value = '';
                placeholder.style.display = '';
                errorBox.style.display = 'none';
            }

            canvas.addEventListener('pointerdown', startDrawing);
            canvas.addEventListener('pointermove', draw);
            canvas.addEventListener('pointerup', stopDrawing);
            canvas.addEventListener('pointercancel', stopDrawing);
            canvas.addEventListener('pointerleave', function (event) {
                if (drawing && event.buttons === 0) {
                    stopDrawing();
                }
            });

            document.getElementById('clear-signature').addEventListener('click', clearSignature);

            document.querySelectorAll('input[name="checkout_to_type"]').forEach(function (radio) {
                radio.addEventListener('change', function () {
                    toggleSection();
                    syncStatusWithTarget();
                });
            });

            syncStatusWithTarget();

            // Rellena nombre y puesto con el usuario seleccionado, si están vacíos.
            if (window.jQuery) {
                var receiverJobtitles = @json($userJobtitles ?? []);

                window.jQuery(document).on('change', '#assigned_user_select', function () {
                    var nameField = document.getElementById('receiver_name');
                    var jobField = document.getElementById('receiver_jobtitle');
                    var selectedId = window.jQuery(this).val();
                    var selectedName = window.jQuery(this).find('option:selected').text();

                    if (nameField && !nameField.value.trim() && selectedName) {
                        nameField.value = selectedName.trim();
                    }

                    if (jobField && !jobField.value.trim() && selectedId && receiverJobtitles[selectedId]) {
                        jobField.value = receiverJobtitles[selectedId];
                    }
                });
            }

            form.addEventListener('submit', function (event) {
                if (!isUserCheckout()) {
                    return;
                }

                if (!hasSignature) {
                    event.preventDefault();
                    errorBox.style.display = '';
                    canvas.scrollIntoView({behavior: 'smooth', block: 'center'});
                    return;
                }

                signatureInput.value = canvas.toDataURL('image/png');
            });

            toggleSection();
        })();
    </script>
@stop
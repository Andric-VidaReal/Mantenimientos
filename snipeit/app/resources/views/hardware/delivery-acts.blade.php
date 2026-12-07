@extends('layouts/default')

{{-- Page title --}}
@section('title')
    Actas de entrega
    @parent
@stop

@section('content')
    <div class="row">
        <div class="col-md-12">
            <div class="box box-default">
                <div class="box-header with-border">
                    <h2 class="box-title">
                        <i class="fas fa-file-signature" aria-hidden="true"></i>
                        Actas de entrega
                    </h2>
                    <div class="box-tools pull-right">
                        <a href="{{ route('hardware.index') }}" class="btn btn-sm btn-default">
                            <i class="fas fa-barcode" aria-hidden="true"></i> Ir a equipos
                        </a>
                    </div>
                </div>
                <div class="box-body">
                    <p class="help-block">
                        Aquí aparecen las actas firmadas digitalmente al asignar un equipo a una persona.
                        Cada acta guarda una copia de los datos, la firma y la fecha de la entrega.
                    </p>

                    @if ($acts->count() === 0)
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle" aria-hidden="true"></i>
                            Todavía no hay actas de entrega. Se crean automáticamente al asignar un equipo a un usuario.
                        </div>
                    @else
                        <div class="table-responsive">
                            <table class="table table-striped table-hover">
                                <thead>
                                    <tr>
                                        <th>Acta</th>
                                        <th>Fecha</th>
                                        <th>Colaborador</th>
                                        <th>DPI</th>
                                        <th>Equipo</th>
                                        <th>Código / S/N</th>
                                        <th class="text-right">PDF</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach ($acts as $act)
                                        <tr>
                                            <td>#{{ str_pad($act->id, 5, '0', STR_PAD_LEFT) }}</td>
                                            <td>{{ $act->signed_at ? $act->signed_at->format('d/m/Y') : '—' }}</td>
                                            <td>
                                                <strong>{{ $act->receiver_name }}</strong>
                                                @if ($act->receiver_department)
                                                    <br><small class="text-muted">{{ $act->receiver_department }}</small>
                                                @endif
                                            </td>
                                            <td>{{ $act->receiver_dpi }}</td>
                                            <td>
                                                @if ($act->asset)
                                                    <a href="{{ route('hardware.view', $act->asset->id) }}">
                                                        {{ $act->equipment_description ?: $act->asset->name }}
                                                    </a>
                                                @else
                                                    {{ $act->equipment_description }}
                                                @endif
                                            </td>
                                            <td>{{ $act->asset_tag }} / {{ $act->serial ?: 'N/A' }}</td>
                                            <td class="text-right">
                                                <a href="{{ route('delivery-acts.pdf', $act->id) }}" class="btn btn-sm btn-primary">
                                                    <i class="far fa-file-pdf" aria-hidden="true"></i> Descargar
                                                </a>
                                            </td>
                                        </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>

                        <div class="text-center">
                            {{ $acts->links() }}
                        </div>
                    @endif
                </div>
            </div>
        </div>
    </div>
@stop

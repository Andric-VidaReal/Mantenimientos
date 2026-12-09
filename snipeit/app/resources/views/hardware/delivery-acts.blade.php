@extends('layouts/default')

{{-- Page title --}}
@section('title')
    Actas de entrega
    @parent
@stop

@section('content')
    <style>
        .acts-filters .form-group {
            margin-bottom: 10px;
        }
        .acts-filters label {
            font-size: 12px;
            color: #666;
            margin-bottom: 2px;
        }
        @media (max-width: 767px) {
            .acts-table { display: block; width: 100% !important; }
            .acts-table thead {
                display: none;
            }
            .acts-table tbody { display: block; width: 100% !important; }
            .acts-table tbody tr {
                display: block;
                border: 1px solid #ddd;
                border-left: 4px solid #3c8dbc;
                border-radius: 6px;
                margin-bottom: 12px;
                padding: 8px 10px;
                background: #fff;
            }
            .acts-table tbody td {
                display: block;
                border: 0;
                padding: 3px 0;
            }
            .acts-table tbody td[data-label]:not([data-label=""])::before {
                content: attr(data-label) ": ";
                font-weight: 600;
                color: #666;
            }
            .acts-table tbody td.act-pdf {
                text-align: left !important;
                margin-top: 6px;
            }
        }
    </style>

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

                    <form method="GET" action="{{ route('delivery-acts.index') }}" class="acts-filters">
                        <div class="row">
                            <div class="col-md-4 col-sm-6">
                                <div class="form-group">
                                    <label for="search">Buscar</label>
                                    <input type="text" name="search" id="search" class="form-control"
                                           value="{{ $search }}" placeholder="Colaborador, DPI, etiqueta o serie">
                                </div>
                            </div>
                            <div class="col-md-2 col-sm-3">
                                <div class="form-group">
                                    <label for="company_id">Empresa</label>
                                    <select name="company_id" id="company_id" class="form-control">
                                        <option value="">Todas</option>
                                        @foreach ($companies as $company)
                                            <option value="{{ $company->id }}" {{ (string) $companyId === (string) $company->id ? 'selected' : '' }}>
                                                {{ $company->name }}
                                            </option>
                                        @endforeach
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-2 col-sm-3">
                                <div class="form-group">
                                    <label for="from">Desde</label>
                                    <input type="date" name="from" id="from" class="form-control" value="{{ $from }}">
                                </div>
                            </div>
                            <div class="col-md-2 col-sm-3">
                                <div class="form-group">
                                    <label for="to">Hasta</label>
                                    <input type="date" name="to" id="to" class="form-control" value="{{ $to }}">
                                </div>
                            </div>
                            <div class="col-md-2 col-sm-3">
                                <div class="form-group">
                                    <label>&nbsp;</label>
                                    <div>
                                        <button type="submit" class="btn btn-primary">
                                            <i class="fas fa-search" aria-hidden="true"></i> Filtrar
                                        </button>
                                        <a href="{{ route('delivery-acts.index') }}" class="btn btn-default">Limpiar</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>

                    @if ($acts->total() > 0)
                        <p class="text-muted acts-summary">
                            Mostrando {{ $acts->firstItem() }}–{{ $acts->lastItem() }} de {{ $acts->total() }}
                            {{ $acts->total() === 1 ? 'acta' : 'actas' }}.
                        </p>
                    @endif

                    @if ($acts->count() === 0)
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle" aria-hidden="true"></i>
                            @if ($search !== '' || $companyId || $from || $to)
                                No hay actas que coincidan con los filtros.
                                <a href="{{ route('delivery-acts.index') }}">Limpiar filtros</a>.
                            @else
                                Todavía no hay actas de entrega. Se crean automáticamente al asignar un equipo a un usuario.
                            @endif
                        </div>
                    @else
                        <div class="table-responsive">
                            <table class="table table-striped table-hover acts-table">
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
                                            <td data-label="Acta">#{{ str_pad($act->id, 5, '0', STR_PAD_LEFT) }}</td>
                                            <td data-label="Fecha">{{ $act->signed_at ? $act->signed_at->format('d/m/Y') : '—' }}</td>
                                            <td data-label="Colaborador">
                                                <strong>{{ $act->receiver_name }}</strong>
                                                @if ($act->receiver_department || ($act->receiver && $act->receiver->company))
                                                    <br><small class="text-muted">
                                                        {{ $act->receiver_department }}
                                                        @if ($act->receiver_department && $act->receiver && $act->receiver->company)
                                                            ·
                                                        @endif
                                                        {{ $act->receiver && $act->receiver->company ? $act->receiver->company->name : '' }}
                                                    </small>
                                                @endif
                                            </td>
                                            <td data-label="DPI">{{ $act->receiver_dpi }}</td>
                                            <td data-label="Equipo">
                                                @if ($act->asset)
                                                    <a href="{{ route('hardware.view', $act->asset->id) }}">
                                                        {{ $act->equipment_description ?: $act->asset->name }}
                                                    </a>
                                                @else
                                                    {{ $act->equipment_description }}
                                                @endif
                                            </td>
                                            <td data-label="Código / S/N">{{ $act->asset_tag }} / {{ $act->serial ?: 'N/A' }}</td>
                                            <td class="text-right act-pdf" data-label="">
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

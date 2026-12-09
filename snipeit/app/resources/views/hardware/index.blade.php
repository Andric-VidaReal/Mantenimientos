@extends('layouts/default')

@section('title0')

  @if ((Request::get('company_id')) && ($company))
    {{ $company->name }}
  @endif



@if (Request::get('status'))
  @if (Request::get('status')=='Pending')
    {{ trans('general.pending') }}
  @elseif (Request::get('status')=='RTD')
    {{ trans('general.ready_to_deploy') }}
  @elseif (Request::get('status')=='Deployed')
    {{ trans('general.deployed') }}
  @elseif (Request::get('status')=='Undeployable')
    {{ trans('general.undeployable') }}
  @elseif (Request::get('status')=='Deployable')
    {{ trans('general.deployed') }}
  @elseif (Request::get('status')=='Requestable')
    {{ trans('admin/hardware/general.requestable') }}
  @elseif (Request::get('status')=='Archived')
    {{ trans('general.archived') }}
  @elseif (Request::get('status')=='Deleted')
    {{ trans('general.deleted') }}
  @endif
@else
{{ trans('general.all') }}
@endif
{{ trans('general.assets') }}

  @if (Request::has('order_number'))
    : Order #{{ Request::get('order_number') }}
  @endif
@stop

{{-- Page title --}}
@section('title')
@yield('title0')  @parent
@stop

@section('header_right')
  <div class="btn-group pull-right">
    @can('checkout', \App\Models\Asset::class)
      <a href="{{ route('hardware.bulkcheckout.show') }}" class="btn btn-default">
        <i class="fas fa-sign-out-alt" aria-hidden="true"></i> Asignar
      </a>
    @endcan
    <a href="{{ route('reports/custom') }}" class="btn btn-default">
      <i class="fas fa-download" aria-hidden="true"></i> Exportar
    </a>
    @can('create', \App\Models\Asset::class)
      <a href="{{ route('hardware.create') }}" class="btn btn-primary">
        <i class="fas fa-plus" aria-hidden="true"></i> Nuevo equipo
      </a>
    @endcan
  </div>
@stop

{{-- Page content --}}
@section('content')

<div class="row">
  <div class="col-md-12">
    <div class="box">
      <div class="box-body">

        {{-- Filtros simples: estado, empresa y ubicación --}}
        <form method="GET" action="{{ route('hardware.index') }}" class="row asset-filters" style="margin-bottom: 10px;">
          @if (Request::has('status') && !Request::has('status_id'))
            <input type="hidden" name="status" value="{{ Request::get('status') }}">
          @endif
          @if (Request::has('order_number'))
            <input type="hidden" name="order_number" value="{{ Request::get('order_number') }}">
          @endif
          <div class="col-md-3 col-sm-3" style="margin-bottom: 8px;">
            <label class="sr-only" for="filter_status_id">Estado</label>
            <select name="status_id" id="filter_status_id" class="form-control select2" onchange="this.form.submit()">
              <option value="">Todos los estados</option>
              @foreach ($statuslabels as $statuslabel)
                <option value="{{ $statuslabel->id }}" {{ (string) Request::get('status_id') === (string) $statuslabel->id ? 'selected' : '' }}>{{ $statuslabel->name }}</option>
              @endforeach
            </select>
          </div>
          <div class="col-md-3 col-sm-3" style="margin-bottom: 8px;">
            <label class="sr-only" for="filter_company_id">Empresa</label>
            <select name="company_id" id="filter_company_id" class="form-control select2" onchange="this.form.submit()">
              <option value="">Todas las empresas</option>
              @foreach ($companies as $company_option)
                <option value="{{ $company_option->id }}" {{ (string) Request::get('company_id') === (string) $company_option->id ? 'selected' : '' }}>{{ $company_option->name }}</option>
              @endforeach
            </select>
          </div>
          <div class="col-md-3 col-sm-3" style="margin-bottom: 8px;">
            <label class="sr-only" for="filter_location_id">Ubicación</label>
            <select name="location_id" id="filter_location_id" class="form-control select2" onchange="this.form.submit()">
              <option value="">Todas las ubicaciones</option>
              @foreach ($locations as $location_option)
                <option value="{{ $location_option->id }}" {{ (string) Request::get('location_id') === (string) $location_option->id ? 'selected' : '' }}>{{ $location_option->name }}</option>
              @endforeach
            </select>
          </div>
          <div class="col-md-3 col-sm-3" style="margin-bottom: 8px;">
            <a href="{{ route('hardware.index') }}" class="btn btn-default btn-block">
              <i class="fas fa-times" aria-hidden="true"></i> Limpiar filtros
            </a>
          </div>
        </form>

        <div class="row">
          <div class="col-md-12">

            @if (Request::get('status')!='Deleted')

              @include('partials.asset-bulk-actions')

            @endif

            <table
              data-advanced-search="true"
              data-click-to-select="true"
              data-columns="{{ \App\Presenters\AssetPresenter::dataTableLayoutSimple() }}"
              data-cookie-id-table="assetsListingTableSimple"
              data-pagination="true"
              data-id-table="assetsListingTable"
              data-search="true"
              data-side-pagination="server"
              data-show-columns="true"
              data-show-export="true"
              data-show-footer="true"
              data-show-refresh="true"
              data-sort-order="asc"
              data-sort-name="asset_tag"
              data-show-fullscreen="true"
              data-toolbar="#assetsBulkEditToolbar"
              data-bulk-button-id="#bulkAssetEditButton"
              data-bulk-form-id="#assetsBulkForm"
              id="assetsListingTable"
              class="table table-striped snipe-table"
              data-url="{{ route('api.assets.index',
                  array('status' => e(Request::get('status')),
                  'order_number'=>e(Request::get('order_number')),
                  'company_id'=>e(Request::get('company_id')),
                  'status_id'=>e(Request::get('status_id')),
                  'location_id'=>e(Request::get('location_id')))) }}"
              data-export-options='{
              "fileName": "export{{ (Request::has('status')) ? '-'.str_slug(Request::get('status')) : '' }}-assets-{{ date('Y-m-d') }}",
              "ignoreColumn": ["actions","image","change","checkbox","checkincheckout","icon"]
              }'>
            </table>

          </div><!-- /.col -->
        </div><!-- /.row -->

      </div><!-- ./box-body -->
    </div><!-- /.box -->
  </div>
</div>

{{-- En pantallas pequeñas la tabla se muestra como tarjetas --}}
<style>
#assetsListingTable tbody td:last-child .btn {
  padding: 3px 6px;
}
#assetsListingTable tbody td:last-child .btn.bg-maroon,
#assetsListingTable tbody td:last-child .btn.bg-purple {
  min-width: 0;
}
@media (max-width: 767px) {
  .content-header .pull-right {
    float: none !important;
    margin-top: 8px;
  }
  .content-header .pull-right .btn-group {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
  }
  .content-header .pull-right .btn {
    flex: 1 1 auto;
    margin: 2px;
  }
  .sticky-header-container { display: none !important; }
  #assetsListingTable { display: block; width: 100% !important; }
  #assetsListingTable colgroup { display: none !important; }
  #assetsListingTable thead { display: none; }
  #assetsListingTable tbody { display: block; width: 100% !important; }
  #assetsListingTable tbody tr {
    display: block;
    width: auto !important;
    position: relative;
    border: 1px solid #d2d6de;
    border-left: 4px solid #3c8dbc;
    border-radius: 6px;
    padding: 8px 10px;
    margin-bottom: 12px;
    background: #fff;
  }
  #assetsListingTable tbody td {
    display: block;
    width: 100% !important;
    border: 0;
    padding: 3px 0;
    white-space: normal !important;
  }
  #assetsListingTable tbody td nobr { white-space: normal !important; }
  #assetsListingTable tbody td[data-label="Acciones"] span { white-space: normal !important; }
  #assetsListingTable tbody td[data-label="Acciones"] .btn { margin-bottom: 3px; }
  #assetsListingTable tbody td[data-label]:not([data-label=""])::before {
    content: attr(data-label) ": ";
    font-weight: 600;
    color: #666;
  }
  #assetsListingTable tbody td[data-label=""] {
    position: absolute;
    top: 6px;
    right: 8px;
    width: auto !important;
    padding: 0;
  }
}
</style>

@stop

@section('moar_scripts')
@include('partials.bootstrap-table')

<script nonce="{{ csrf_token() }}">
  $(function () {
    // Copia el título de cada columna a su celda para poder mostrarlo como
    // etiqueta cuando la tabla se convierte en tarjetas en el teléfono.
    function labelAssetCards() {
      var $table = $('#assetsListingTable');
      var labels = [];
      $table.find('thead th').each(function () {
        labels.push($(this).text().trim());
      });
      $table.find('tbody tr').each(function () {
        $(this).find('td').each(function (index) {
          if (!$(this).attr('data-label')) {
            $(this).attr('data-label', labels[index] || '');
          }
        });
      });
    }

    $('#assetsListingTable')
      .on('post-body.bs.table', labelAssetCards)
      .on('post-header.bs.table', labelAssetCards);

    labelAssetCards();
  });
</script>

@stop

@extends('layouts/basic')

{{-- Page title --}}
@section('title')
403
@parent
@stop

{{-- Page content --}}

@section('content')



<div class="row">
  <div class="col-md-8 col-md-offset-2">

    <div style="padding-top: 200px">
      <img src="{{ url('/') }}/img/sad-panda.png" style="width: 200px; height: 200px;" class="pull-left">
            <div class="error-content">
              <h2><i class="fas fa-exclamation-triangle text-yellow"></i> 403 Acceso denegado.</h2>
              <p>
                No tiene autorización para realizar esta acción. Puede <a href="{{ url('/') }}">volver al tablero</a> o contactar con su administrador.
              </p>

    </div>
</div>
@stop

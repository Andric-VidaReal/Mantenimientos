<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>Acta de entrega - {{ $act->asset_tag }}</title>
    <style>
        @page {
            margin: 30px 42px 28px 42px;
        }

        body {
            font-family: "DejaVu Sans", sans-serif;
            color: #1f2d3d;
            font-size: 10pt;
            line-height: 1.28;
        }

        table {
            border-collapse: collapse;
        }

        .header-box {
            width: 100%;
            border: 1.4px solid #1f2d3d;
            margin-bottom: 12px;
        }

        .header-box td {
            vertical-align: middle;
        }

        .logo-cell {
            width: 1.55in;
            border-right: 1.4px solid #1f2d3d;
            text-align: center;
            padding: 4px 8px;
        }

        .logo-cell img {
            max-width: 1.35in;
            max-height: 0.52in;
        }

        .logo-fallback {
            font-size: 8pt;
            font-weight: bold;
            color: #2f3e4e;
            line-height: 1.15;
        }

        .title-cell {
            text-align: center;
            padding: 4px 10px;
        }

        .title {
            font-size: 15pt;
            font-weight: bold;
            color: #2f3e4e;
            line-height: 1.15;
        }

        .process {
            text-align: center;
            font-weight: bold;
            font-size: 11pt;
            line-height: 1.3;
            margin: 12px 0 8px 0;
        }

        .form-table {
            width: 100%;
            margin-bottom: 10px;
        }

        .form-table td {
            border: 1.1px solid #1f2d3d;
            padding: 2px 8px;
            font-size: 10pt;
            height: 0.24in;
            vertical-align: middle;
        }

        .form-table .label {
            background: #3b4a5a;
            color: #ffffff;
            font-weight: bold;
            width: 26%;
        }

        .form-table .value {
            text-align: center;
        }

        .value-italic {
            font-style: italic;
            font-weight: bold;
        }

        .value-name {
            font-weight: bold;
        }

        .equip-table {
            width: 100%;
            margin-bottom: 12px;
        }

        .equip-table th {
            background: #3b4a5a;
            color: #ffffff;
            text-align: left;
            font-weight: bold;
            border: 1.1px solid #1f2d3d;
            padding: 2px 8px;
            font-size: 10pt;
        }

        .equip-table td {
            border: 1.1px solid #1f2d3d;
            vertical-align: top;
            padding: 3px 8px;
            font-size: 10pt;
            height: 0.62in;
        }

        .equip-name {
            font-weight: bold;
        }

        .spec-line {
            margin: 0 0 2px 0;
        }

        .serial-line {
            margin-top: 12px;
        }

        .obs {
            margin: 8px 0 12px 0;
            font-size: 10.5pt;
        }

        .obs-label {
            font-weight: bold;
        }

        .obs-value {
            font-style: italic;
            text-decoration: underline;
        }

        .sig-table {
            width: 100%;
            margin-bottom: 14px;
        }

        .sig-table td {
            border: 1.1px solid #1f2d3d;
            vertical-align: bottom;
            padding: 3px 8px;
        }

        .sig-cell {
            height: 0.66in;
        }

        .sig-image {
            max-height: 0.58in;
            max-width: 100%;
        }

        .sig-name {
            font-size: 10.5pt;
            font-weight: bold;
            color: #1f2d3d;
        }

        .sig-label {
            width: 50%;
            font-size: 10pt;
        }

        .nota {
            font-size: 10pt;
            line-height: 1.35;
            margin: 0 0 12px 0;
        }

        .clause {
            font-size: 9.5pt;
            line-height: 1.35;
            text-align: justify;
            margin: 0;
        }

        .final-sig {
            width: 100%;
            margin-top: 14px;
        }

        .final-sig td {
            border: 1.1px solid #1f2d3d;
            vertical-align: bottom;
            padding: 3px 8px;
        }

        .final-sig .box {
            height: 0.56in;
            text-align: center;
        }

        .final-sig .label {
            width: 33.33%;
            font-size: 10.5pt;
        }

        .muted {
            color: #5c6b7a;
        }
    </style>
</head>
<body>

<div class="header-box">
    <table>
        <tr>
            <td class="logo-cell">
                @if ($logo)
                    <img src="{{ str_replace('\\', '/', $logo) }}" alt="{{ $config->site_name }}">
                @else
                    <div class="logo-fallback">{{ $config->site_name }}</div>
                @endif
            </td>
            <td class="title-cell">
                <div class="title">
                    FORMATO DE ENTREGA DE EQUIPO DE CÓMPUTO<br>
                    NUEVOS COLABORADORES
                </div>
            </td>
        </tr>
    </table>
</div>

<div class="process">
    Proceso de Gestión del Talento Humano<br>
    Nuevos colaboradores
</div>

<table class="form-table">
    <tr>
        <td class="label">Fecha:</td>
        <td class="value">{{ $act->signed_at->locale('es')->isoFormat('D [de] MMMM [del] YYYY') }}</td>
    </tr>
    <tr>
        <td class="label">Departamento:</td>
        <td class="value value-italic">{{ $act->receiver_department ?: 'N/A' }}</td>
    </tr>
    <tr>
        <td class="label">Puesto:</td>
        <td class="value">{{ $act->receiver_jobtitle ?: 'N/A' }}</td>
    </tr>
    <tr>
        <td class="label">Nombre del colaborador:</td>
        <td class="value value-name">{{ $act->receiver_name }}</td>
    </tr>
</table>

@php
    $actAsset = $act->asset;
    $marca = ($actAsset && $actAsset->model && $actAsset->model->manufacturer)
        ? $actAsset->model->manufacturer->name
        : '';
@endphp

<table class="equip-table">
    <tr>
        <th style="width: 50%;">Equipo</th>
        <th style="width: 50%;">Especificaciones</th>
    </tr>
    <tr>
        <td>
            <span class="equip-name">{{ $act->equipment_description ?: ($act->asset_name ?: 'Equipo asignado') }}</span>
        </td>
        <td>
            <div class="spec-line">{{ $marca ?: 'Equipo asignado' }}</div>
            <div class="spec-line">Modelo: {{ $act->model_name ?: 'N/A' }}</div>
            <div class="serial-line">S/N: {{ $act->serial ?: 'N/A' }}</div>
        </td>
    </tr>
</table>

<div class="obs">
    <span class="obs-label">OBSERVACIONES:</span>
    <span class="obs-value">{{ $act->observations ?: 'Sin observaciones adicionales.' }}</span>
</div>

<table class="sig-table">
    <tr>
        <td class="sig-cell" style="width: 50%;">
            @if ($act->signature)
                <img class="sig-image" src="{{ $act->signature }}" alt="Firma digital">
            @endif
        </td>
        <td class="sig-cell" style="width: 50%; text-align: center; vertical-align: middle;">
            <span class="sig-name">{{ $act->receiver_name }}</span>
        </td>
    </tr>
    <tr>
        <td class="sig-label">Firma de quien recibe</td>
        <td class="sig-label">Nombre</td>
    </tr>
</table>

<p class="nota">
    <strong>NOTA:</strong> El equipo es para uso exclusivo de tareas asignadas al puesto de trabajo, será
    responsabilidad del usuario el uso y cuidado de este.
</p>

<p class="clause">
    <strong>CLAUSULA DE RESPONSABILIDAD:</strong><br>
    A partir de la entrega del equipo declaro que soy responsable del cuidado del equipo, de informar al
    departamento de IT de algún desperfecto que encuentre y también me hago responsable del pago del equipo
    en caso de robo, o de la reparación en caso de daño parcial o total; para el efecto llegaré a un acuerdo
    con el departamento de Recursos Humanos.
</p>

<table class="final-sig">
    <tr>
        <td class="box" style="vertical-align: middle;">{{ $act->receiver_name }}</td>
        <td class="box">
            @if ($act->signature)
                <img class="sig-image" src="{{ $act->signature }}" alt="Firma digital">
            @endif
        </td>
        <td class="box" style="vertical-align: middle;">{{ $act->receiver_dpi }}</td>
    </tr>
    <tr>
        <td class="label">Nombre completo</td>
        <td class="label">Firma</td>
        <td class="label">DPI</td>
    </tr>
</table>

</body>
</html>

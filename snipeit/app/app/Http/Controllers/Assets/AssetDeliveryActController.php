<?php

namespace App\Http\Controllers\Assets;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\AssetDeliveryAct;
use App\Models\Company;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AssetDeliveryActController extends Controller
{
    /**
     * Listado de actas de entrega generadas.
     *
     * @return \Illuminate\View\View
     */
    public function index(Request $request)
    {
        $this->authorize('index', Asset::class);

        $search = trim((string) $request->input('search'));
        $companyId = $request->input('company_id');
        $from = $request->input('from');
        $to = $request->input('to');

        $acts = AssetDeliveryAct::with(['asset', 'receiver.company'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('receiver_name', 'like', '%'.$search.'%')
                        ->orWhere('receiver_dpi', 'like', '%'.$search.'%')
                        ->orWhere('receiver_department', 'like', '%'.$search.'%')
                        ->orWhere('asset_tag', 'like', '%'.$search.'%')
                        ->orWhere('serial', 'like', '%'.$search.'%')
                        ->orWhere('equipment_description', 'like', '%'.$search.'%');
                });
            })
            ->when($companyId, function ($query) use ($companyId) {
                $query->whereHas('receiver', function ($sub) use ($companyId) {
                    $sub->where('company_id', $companyId);
                });
            })
            ->when($from, function ($query) use ($from) {
                $query->whereDate('signed_at', '>=', $from);
            })
            ->when($to, function ($query) use ($to) {
                $query->whereDate('signed_at', '<=', $to);
            })
            ->orderBy('signed_at', 'desc')
            ->orderBy('id', 'desc')
            ->paginate(20)
            ->appends($request->only('search', 'company_id', 'from', 'to'));

        $companies = Company::orderBy('name')->get();

        return view('hardware/delivery-acts', compact('acts', 'companies', 'search', 'companyId', 'from', 'to'));
    }

    /**
     * Genera y descarga el PDF de un acta.
     *
     * @param int $actId
     * @return \Illuminate\Http\Response
     */
    public function pdf($actId)
    {
        $act = AssetDeliveryAct::findOrFail($actId);

        if ($act->asset) {
            $this->authorize('view', $act->asset);
        } elseif (! Auth::user()->hasAccess('admin')) {
            abort(403);
        }

        $config = \App\Models\Setting::getSettings();

        $logo = null;
        if ($config->logo) {
            $logoPath = public_path('uploads/'.$config->logo);
            $logoExtension = strtolower(pathinfo($logoPath, PATHINFO_EXTENSION));

            if (file_exists($logoPath) && in_array($logoExtension, ['png', 'jpg', 'jpeg', 'gif'])) {
                $logo = $logoPath;
            }
        }

        if (! $logo) {
            $defaultLogo = public_path('img/vidareal-logo.jpg');
            if (file_exists($defaultLogo)) {
                $logo = $defaultLogo;
            }
        }

        $pdf = Pdf::loadView('hardware/delivery-act-pdf', [
            'act' => $act,
            'config' => $config,
            'logo' => $logo,
        ])->setPaper('letter');

        return $pdf->download($act->pdfFilename());
    }

    /**
     * Guarda el acta cuando se asigna un equipo a un usuario.
     *
     * @param Asset $asset
     * @param User $receiver
     * @param User $admin
     * @param string $checkoutAt
     * @param string|null $note
     * @param string $receiverName
     * @param string|null $receiverJobtitle
     * @param string $receiverDpi
     * @param string $signature
     * @return AssetDeliveryAct
     */
    public static function record(Asset $asset, User $receiver, User $admin, $checkoutAt, $note, $receiverName, $receiverJobtitle, $receiverDpi, $signature)
    {
        $signature = trim((string) $signature);

        if (! preg_match('#^data:image/(png|jpe?g);base64,#', $signature)) {
            throw new \InvalidArgumentException('La firma digital no tiene un formato válido.');
        }

        $equipmentDescription = $asset->name;

        if (! $equipmentDescription) {
            $equipmentDescription = trim(
                ($asset->model && $asset->model->manufacturer ? $asset->model->manufacturer->name : '').
                ' '.
                ($asset->model ? $asset->model->name : '')
            );
        }

        $observations = trim((string) $note);

        if ($observations === '') {
            $observations = 'Se le asigna '.$equipmentDescription.' a '.$receiverName.'.';
        }

        return AssetDeliveryAct::create([
            'asset_id' => $asset->id,
            'user_id' => $receiver->id,
            'created_by' => $admin->id,
            'receiver_name' => $receiverName,
            'receiver_dpi' => $receiverDpi,
            'receiver_jobtitle' => $receiverJobtitle ?: $receiver->jobtitle,
            'receiver_department' => $receiver->department ? $receiver->department->name : null,
            'asset_tag' => $asset->asset_tag,
            'asset_name' => $asset->name,
            'model_name' => $asset->model ? $asset->model->name : null,
            'serial' => $asset->serial,
            'equipment_description' => $equipmentDescription,
            'observations' => $observations,
            'signature' => $signature,
            'signed_at' => Carbon::parse($checkoutAt),
        ]);
    }
}

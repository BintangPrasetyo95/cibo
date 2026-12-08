<?php

namespace App\Http\Middleware;

use App\Models\Film;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'peran' => $user->peran,
                ] : null,
                'can' => [
                    'kelolaFilm' => $user?->can('create', Film::class) ?? false,
                    'kelolaJadwal' => $user?->can('create', Jadwal::class) ?? false,
                    'kelolaPemesanan' => $user?->can('viewAny', Pemesanan::class) ?? false,
                    'melihatLaporan' => $user?->can('melihat-laporan') ?? false,
                ],
            ],
            'flash' => [
                'sukses' => fn () => $request->session()->get('sukses'),
                'galat' => fn () => $request->session()->get('galat'),
            ],
        ];
    }
}
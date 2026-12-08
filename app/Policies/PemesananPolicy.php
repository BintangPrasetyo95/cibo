<?php

namespace App\Policies;

use App\Models\Pemesanan;
use App\Models\User;

class PemesananPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function view(User $user, Pemesanan $pemesanan): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function create(User $user): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function update(User $user, Pemesanan $pemesanan): bool
    {
        return in_array($user->peran, ['admin', 'kasir'], true);
    }

    public function delete(User $user, Pemesanan $pemesanan): bool
    {
        return $user->peran === 'admin' && $pemesanan->status_bayar === 'batal';
    }
}
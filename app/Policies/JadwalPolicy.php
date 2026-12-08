<?php

namespace App\Policies;

use App\Models\Jadwal;
use App\Models\User;

class JadwalPolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Jadwal $jadwal): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Jadwal $jadwal): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Jadwal $jadwal): bool
    {
        return $user->isAdmin();
    }
}
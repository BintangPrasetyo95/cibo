<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\FilmController;
use App\Http\Controllers\JadwalController;
use App\Http\Controllers\LaporanController;
use App\Http\Controllers\PemesananController;
use Illuminate\Support\Facades\Route;

Route::get('/', [FilmController::class, 'index'])->name('home');

// 7 Aksi RESTful resource film (Pertemuan 2-7)
Route::resource('film', FilmController::class);
Route::resource('jadwal', JadwalController::class);

// Rute Autentikasi Tamu (Guest)
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'tampilLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'prosesLogin'])->middleware('throttle:5,1');
    Route::get('/register', [AuthController::class, 'tampilRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'prosesRegister']);
});

// Rute Logout Pengguna
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Modul Pemesanan (Admin & Kasir) dan Laporan Rekapitulasi (Khusus Admin)
Route::middleware(['auth', 'peran:admin,kasir'])->group(function () {
    Route::resource('pemesanan', PemesananController::class)
        ->only(['index', 'create', 'store', 'show', 'update', 'destroy']);
});

Route::middleware(['auth', 'peran:admin'])->group(function () {
    Route::get('/laporan', [LaporanController::class, 'index'])->name('laporan.index');
});
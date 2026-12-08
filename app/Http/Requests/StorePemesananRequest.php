<?php

namespace App\Http\Requests;

use App\Models\Jadwal;
use App\Models\Pemesanan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StorePemesananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Pemesanan::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('nomor_kursi')) {
            $this->merge([
                'nomor_kursi' => strtoupper(trim((string) $this->input('nomor_kursi'))),
            ]);
        }

        if ($this->has('nama_pemesan')) {
            $this->merge([
                'nama_pemesan' => trim((string) $this->input('nama_pemesan')),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'jadwal_id' => ['required', 'integer', 'exists:jadwals,id'],
            'nama_pemesan' => ['required', 'string', 'min:2', 'max:120'],
            'nomor_kursi' => ['required', 'string', 'regex:/^[A-D]([1-9]|10)$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'jadwal_id.required' => 'Jadwal tayang wajib dipilih.',
            'jadwal_id.exists' => 'Jadwal tayang yang dipilih tidak ditemukan.',
            'nama_pemesan.required' => 'Nama pemesan wajib diisi.',
            'nama_pemesan.min' => 'Nama pemesan minimal 2 karakter.',
            'nomor_kursi.required' => 'Silakan pilih satu kursi pada denah studio.',
            'nomor_kursi.regex' => 'Nomor kursi harus berada di antara A1 sampai D10.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $jadwalId = (int) $this->input('jadwal_id');
            $kursi = (string) $this->input('nomor_kursi');

            $sudahTerisi = Pemesanan::where('jadwal_id', $jadwalId)
                ->where('nomor_kursi', $kursi)
                ->where('status_bayar', '!=', 'batal')
                ->exists();

            if ($sudahTerisi) {
                $validator->errors()->add(
                    'nomor_kursi',
                    "Kursi {$kursi} sudah dipesan pada jadwal ini. Silakan pilih kursi lain."
                );
                return;
            }

            $jadwal = Jadwal::find($jadwalId);
            if ($jadwal) {
                $jumlahAktif = Pemesanan::where('jadwal_id', $jadwalId)
                    ->where('status_bayar', '!=', 'batal')
                    ->count();

                if ($jumlahAktif >= (int) $jadwal->total_kursi) {
                    $validator->errors()->add(
                        'jadwal_id',
                        'Kapasitas kursi untuk jadwal tayang ini sudah penuh.'
                    );
                }
            }
        });
    }
}
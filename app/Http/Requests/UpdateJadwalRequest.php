<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateJadwalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'film_id' => ['required', 'integer', 'exists:films,id'],
            'nama_studio' => ['required', 'string', 'min:3', 'max:50'],
            'tanggal' => ['required', 'date'],
            'jam_mulai' => ['required', 'regex:/^\d{2}:\d{2}(:\d{2})?$/'],
            'harga_tiket' => ['required', 'numeric', 'min:10000', 'max:1000000'],
            'total_kursi' => ['required', 'integer', 'min:10', 'max:200'],
        ];
    }

    public function messages(): array
    {
        return [
            'film_id.required' => 'Film wajib dipilih.',
            'film_id.exists' => 'Film yang dipilih tidak ditemukan di katalog.',
            'nama_studio.required' => 'Nama studio wajib diisi.',
            'nama_studio.min' => 'Nama studio minimal 3 karakter.',
            'nama_studio.max' => 'Nama studio maksimal 50 karakter.',
            'tanggal.required' => 'Tanggal tayang wajib diisi.',
            'tanggal.date' => 'Format tanggal tayang tidak valid.',
            'jam_mulai.required' => 'Jam mulai tayang wajib diisi.',
            'jam_mulai.regex' => 'Format jam mulai harus HH:MM (contoh: 19:30).',
            'harga_tiket.required' => 'Harga tiket wajib diisi.',
            'harga_tiket.numeric' => 'Harga tiket harus berupa angka.',
            'harga_tiket.min' => 'Harga tiket minimal Rp 10.000.',
            'harga_tiket.max' => 'Harga tiket maksimal Rp 1.000.000.',
            'total_kursi.required' => 'Kapasitas kursi wajib diisi.',
            'total_kursi.integer' => 'Kapasitas kursi harus berupa bilangan bulat.',
            'total_kursi.min' => 'Kapasitas studio minimal 10 kursi.',
            'total_kursi.max' => 'Kapasitas studio maksimal 200 kursi.',
        ];
    }
}
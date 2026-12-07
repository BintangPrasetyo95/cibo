<?php

namespace Database\Factories;

use App\Models\Film;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Film>
 */
class FilmFactory extends Factory
{
    protected $model = Film::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $genres = ['Aksi', 'Horor', 'Drama', 'Komedi', 'Petualangan', 'Animasi', 'Thriller', 'Romantis'];
        $ratings = ['SU', '13+', '17+', '21+'];
        $statuses = ['segera', 'tayang', 'selesai'];

        static $posterIndex = 0;

        $posters = [
            'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1574267432553-4b4628081c31?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1616530940355-351fabd9524b?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1512070679279-8988d32161be?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80',
        ];

        $posterUrl = $posters[$posterIndex % count($posters)];
        $posterIndex++;

        $judulList = [
            'Senja di Pelabuhan',
            'Jejak Langkah Terakhir',
            'Di Balik Kabut Merapi',
            'Malam Tanpa Bintang',
            'Surat dari Seberang',
            'Rahasia Kota Tua',
            'Menembus Batas Waktu',
            'Langit di Atas Jakarta',
            'Bayangan di Balik Pintu',
            'Pulang Sebelum Hujan',
        ];

        $sinopsisList = [
            'Seorang jurnalis muda mengungkap misteri lama yang menghubungkan hilangnya kapal dagang dengan rahasia keluarga besar di pesisir.',
            'Perjalanan dua sahabat melintasi pulau demi menepati janji masa kecil sebelum waktu memisahkan mereka.',
            'Di tengah badai yang melanda desa terpencil, seorang dokter harus memilih antara menyelamatkan warga atau membongkar kebenaran.',
            'Kisah tentang pertemuan tak terduga di sebuah stasiun tua yang mengubah arah hidup dua orang asing selamanya.',
            'Ketika masa lalu kembali mengetuk pintu, seorang arsitek harus menghadapi konsekuensi dari keputusan yang pernah ia buat.',
        ];

        return [
            'judul' => fake()->randomElement($judulList),
            'genre' => fake()->randomElement($genres),
            'durasi_menit' => fake()->numberBetween(85, 180),
            'usia_rating' => fake()->randomElement($ratings),
            'sinopsis' => fake()->randomElement($sinopsisList),
            'status_tayang' => fake()->randomElement($statuses),
            'poster_url' => $posterUrl,
        ];
    }
}

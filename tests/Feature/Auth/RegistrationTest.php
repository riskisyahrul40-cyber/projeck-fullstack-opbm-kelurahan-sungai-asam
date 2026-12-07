<?php

namespace Tests\Feature\Auth;

use App\Models\Keluarga;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $this->get('/register')->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Auth/Register')->where('whatsapp_pendaftaran', config('opbm.whatsapp_pendaftaran_rt15')));
    }

    public function test_registration_requires_a_preregistered_nik(): void
    {
        $this->postJson(route('register.cekNik'), ['nik' => '1234567890123456'])->assertOk()
            ->assertJsonPath('valid', false)
            ->assertJsonPath('detail', 'Silakan hubungi Ketua RT Anda untuk mendaftarkan NIK terlebih dahulu.')
            ->assertJsonMissingPath('kontak');

        $this->from('/register')->post('/register', [
            'nik' => '1234567890123456',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ])->assertSessionHasErrors(['nik' => 'NIK belum terdaftar. Hubungi Ketua RT.'])->assertRedirect('/register');

        $this->assertGuest();
    }

    public function test_an_inactive_resident_cannot_register_even_if_their_family_is_active(): void
    {
        $keluarga = Keluarga::create([
            'nik_kk' => '1234567890123456', 'nama_kk' => 'Keluarga Uji', 'status' => 'AKTIF',
        ]);
        $anggota = $keluarga->anggota()->create([
            'nik' => $keluarga->nik_kk, 'nama' => 'Warga Uji', 'hubungan' => 'KEPALA_KELUARGA',
            'peran' => 'KEPALA_KELUARGA', 'status' => 'NONAKTIF',
        ]);
        $this->postJson(route('register.cekNik'), ['nik' => $anggota->nik])->assertOk()
            ->assertJsonPath('valid', false)->assertJsonPath('aksi', 'hubungi_rt');
        $this->from('/register')->post('/register', [
            'nik' => $anggota->nik, 'password' => 'Password123', 'password_confirmation' => 'Password123',
        ])->assertSessionHasErrors(['nik' => 'Data tidak aktif. Hubungi Ketua RT.'])->assertRedirect('/register');
        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['anggota_id' => $anggota->id]);
    }

    public function test_residents_can_register_with_a_preregistered_nik(): void
    {
        $keluarga = Keluarga::create([
            'nik_kk' => '1234567890123456',
            'nama_kk' => 'Keluarga Uji',
            'status' => 'AKTIF',
        ]);
        $anggota = $keluarga->anggota()->create([
            'nik' => $keluarga->nik_kk,
            'nama' => 'Warga Uji',
            'hubungan' => 'KEPALA_KELUARGA',
            'peran' => 'KEPALA_KELUARGA',
        ]);

        $this->post('/register', [
            'nik' => $anggota->nik,
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertSessionHasNoErrors()->assertRedirect('/warga/dashboard');

        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', ['anggota_id' => $anggota->id, 'role' => 'warga']);
    }
}

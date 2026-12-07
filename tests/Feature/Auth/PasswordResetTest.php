<?php

namespace Tests\Feature\Auth;

use App\Models\Keluarga;
use App\Models\Rt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_view_account_recovery_instructions(): void
    {
        $this->get('/forgot-password')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Auth/ForgotPassword'));
    }

    public function test_guests_cannot_change_an_account_password(): void
    {
        $user = User::factory()->create();
        $originalPassword = $user->password;

        $this->post('/forgot-password', ['identifier' => $user->email])
            ->assertMethodNotAllowed();

        $this->assertSame($originalPassword, $user->fresh()->password);
    }

    public function test_bendahara_can_reset_a_family_members_password_in_their_rt(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $keluarga = Keluarga::create(['rt_id' => $rt->id, 'nik_kk' => '1234567890123456', 'nama_kk' => 'Keluarga Uji']);
        $anggota = $keluarga->anggota()->create(['nik' => '1234567890123457', 'nama' => 'Anggota Uji', 'hubungan' => 'ANAK']);
        $user = User::factory()->create([
            'anggota_id' => $anggota->id,
            'failed_attempts' => 5,
            'locked_until' => now()->addMinutes(10),
        ]);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);

        $this->actingAs($bendahara)
            ->post(route('bendahara.keluarga.resetPassword', $keluarga), ['anggota_id' => $anggota->id])
            ->assertRedirect()
            ->assertSessionHas('success', 'Kata sandi Anggota Uji berhasil direset.')
            ->assertSessionHas('password_sementara');

        $this->get('/bendahara/profil')->assertInertia(fn (AssertableInertia $page) => $page
            ->hasFlash('hasilTindakan.pesan', 'Kata sandi Anggota Uji berhasil direset.')
            ->hasFlash('kataSandiSementara'));

        $user->refresh();
        $this->assertFalse(Hash::check('password', $user->password));
        $this->assertSame(0, $user->failed_attempts);
        $this->assertNull($user->locked_until);
    }

    public function test_bendahara_cannot_reset_an_account_in_another_rt(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $otherRt = Rt::create(['kode_rt' => '002', 'nama_rt' => 'RT 002']);
        $keluarga = Keluarga::create(['rt_id' => $otherRt->id, 'nik_kk' => '1234567890123456', 'nama_kk' => 'Keluarga Uji']);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);

        $this->actingAs($bendahara)
            ->post(route('bendahara.keluarga.resetPassword', $keluarga))
            ->assertForbidden();
    }
}

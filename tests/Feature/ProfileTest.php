<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_resident_can_view_their_profile(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/warga/profil')->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Warga/Profil/Index')->where('user.id', $user->id));
    }

    public function test_resident_can_update_their_profile(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->from('/warga/profil')->put('/warga/profil/update', [
            'nama' => 'Warga Uji',
            'email' => $user->email,
        ])->assertSessionHasNoErrors()->assertRedirect('/warga/profil');

        $this->assertSame('Warga Uji', $user->fresh()->nama);

        $this->get('/warga/profil')->assertInertia(fn (AssertableInertia $page) => $page
            ->hasFlash('hasilTindakan', ['jenis' => 'success', 'pesan' => 'Informasi profil berhasil diperbarui.']));
        $this->get('/warga/profil')->assertInertia(fn (AssertableInertia $page) => $page
            ->missingFlash('hasilTindakan'));
    }

    #[DataProvider('aktorProfil')]
    public function test_each_actor_receives_the_same_flash_format(string $role, string $url): void
    {
        $this->actingAs(User::factory()->make(['role' => $role]))
            ->withSession(['error' => 'Data belum bisa disimpan.'])
            ->get($url)
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->hasFlash('hasilTindakan', ['jenis' => 'error', 'pesan' => 'Data belum bisa disimpan.']));
    }

    public static function aktorProfil(): array
    {
        return [
            'Paguyuban' => ['paguyuban', '/admin/profil'],
            'Bendahara' => ['bendahara', '/bendahara/profil'],
            'Warga' => ['warga', '/warga/profil'],
        ];
    }

    public function test_profiles_require_login(): void
    {
        $this->get('/warga/profil')->assertRedirect('/login');
    }

    public function test_resident_cannot_open_the_bendahara_profile(): void
    {
        $this->actingAs(User::factory()->create())->get('/bendahara/profil')->assertForbidden();
    }
}

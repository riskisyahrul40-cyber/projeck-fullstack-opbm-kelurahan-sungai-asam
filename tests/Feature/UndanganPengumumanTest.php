<?php

namespace Tests\Feature;

use App\Models\Pengumuman;
use App\Models\Rt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class UndanganPengumumanTest extends TestCase
{
    use RefreshDatabase;

    public function test_multiple_announcements_can_be_published_in_the_same_month_and_invitation_is_rt_scoped(): void
    {
        Storage::fake('local');
        $this->travelTo(now()->startOfMonth()->addDay());
        $rt = Rt::create(['kode_rt' => '015', 'nama_rt' => 'RT 15']);
        $rtLain = Rt::create(['kode_rt' => '016', 'nama_rt' => 'RT 16']);
        $pengurus = User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id]);
        $warga = User::factory()->create(['role' => 'warga', 'rt_id' => $rt->id]);
        $wargaLain = User::factory()->create(['role' => 'warga', 'rt_id' => $rtLain->id]);

        $this->actingAs($pengurus)->post(route('bendahara.operasional.pengumuman.store'), $this->form())
            ->assertSessionHas('success');
        $this->post(route('bendahara.operasional.pengumuman.store'), [
            'judul' => 'Rapat warga', 'is_penting' => true,
            'tanggal_kegiatan' => now()->addDay()->toDateString(),
            'undangan' => UploadedFile::fake()->createWithContent('rapat.pdf', "%PDF-1.4\n"),
        ] + $this->form())->assertSessionHas('success');

        $item = Pengumuman::where('judul', 'Rapat warga')->sole();
        Storage::disk('local')->assertExists($item->undangan_path);
        $url = route('warga.layanan.pengumuman.undangan', ['id' => $item->id], absolute: false);
        $this->actingAs($warga)->get(route('warga.layanan.pengumuman'))->assertInertia(fn (AssertableInertia $page) => $page
            ->has('pengumuman', 2)->where('pengumuman.0.undangan.nama', 'rapat.pdf')->where('pengumuman.1.undangan', null));
        $this->get(route('warga.layanan.jadwal'))->assertInertia(fn (AssertableInertia $page) => $page
            ->has('jadwal', 7)->has('undangan', 1)->where('undangan.0.lihat', $url));
        $this->get($url)->assertOk()->assertHeader('Content-Type', 'application/pdf')
            ->assertHeader('Content-Disposition', 'inline; filename=rapat-warga.pdf');
        $this->get($url.'?unduh=1')->assertDownload('rapat-warga.pdf');
        $this->actingAs($wargaLain)->get($url)->assertNotFound();
        $this->get(route('warga.layanan.jadwal'))->assertInertia(fn (AssertableInertia $page) => $page->has('undangan', 0));

        $this->actingAs($pengurus)->post(route('bendahara.operasional.pengumuman.arsip', $item->id))->assertSessionHas('success');
        $this->actingAs($warga)->get($url)->assertNotFound();
    }

    public function test_edit_keeps_the_existing_pdf_and_can_replace_or_remove_it(): void
    {
        Storage::fake('local');
        $rt = Rt::create(['kode_rt' => '015', 'nama_rt' => 'RT 15']);
        $pengurus = User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id]);
        $store = route('bendahara.operasional.pengumuman.store');
        $teks = UploadedFile::fake()->createWithContent('teks.txt', 'teks biasa');
        $this->actingAs($pengurus)->post($store, [
            'undangan' => new UploadedFile($teks->getPathname(), 'bukan-pdf.pdf', test: true),
        ] + $this->form())->assertSessionHasErrors('undangan');
        $this->assertDatabaseCount('pengumuman', 0);
        $this->post($store, [
            'undangan' => UploadedFile::fake()->createWithContent('awal.pdf', "%PDF-1.4\n"),
        ] + $this->form())->assertSessionHas('success');
        $item = Pengumuman::sole();
        $pathAwal = $item->undangan_path;
        $url = route('bendahara.operasional.pengumuman.update', $item->id);
        $form = ['_method' => 'PUT'] + $this->form();

        $this->post($url, ['isi' => 'Isi diperbarui.'] + $form)->assertSessionHas('success');
        $this->assertSame($pathAwal, $item->refresh()->undangan_path);

        $this->post($url, [
            'undangan' => UploadedFile::fake()->createWithContent('revisi.pdf', "%PDF-1.4\n"),
        ] + $form)->assertSessionHas('success');
        $pathRevisi = $item->refresh()->undangan_path;
        $this->assertSame('revisi.pdf', $item->nama_undangan);
        Storage::disk('local')->assertMissing($pathAwal)->assertExists($pathRevisi);

        $this->post($url, ['hapus_undangan' => '1'] + $form)->assertSessionHas('success');
        $this->assertNull($item->refresh()->undangan_path);
        Storage::disk('local')->assertMissing($pathRevisi);
    }

    /** @return array{judul: string, isi: string, kategori: string, is_penting: bool} */
    private function form(): array
    {
        return ['judul' => 'Info RT', 'isi' => 'Informasi untuk warga.', 'kategori' => 'UMUM', 'is_penting' => false];
    }
}

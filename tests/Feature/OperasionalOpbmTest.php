<?php

namespace Tests\Feature;

use App\Models\Iuran;
use App\Models\Keluarga;
use App\Models\Rt;
use App\Models\User;
use App\Services\JadwalRt;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class OperasionalOpbmTest extends TestCase
{
    use RefreshDatabase;

    public function test_residents_get_whatsapp_links_for_active_contacts_in_their_rt(): void
    {
        $rt = Rt::create(['kode_rt' => '15', 'nama_rt' => 'RT 15']);
        $rtLain = Rt::create(['kode_rt' => '16', 'nama_rt' => 'RT 16']);
        $warga = User::factory()->create(['role' => 'warga', 'rt_id' => $rt->id]);
        $ketua = User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id, 'no_hp' => '081211111111']);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id, 'no_hp' => '+62 813-1234-567']);
        $petugas = User::factory()->create(['role' => 'petugas_cash', 'rt_id' => $rt->id, 'no_hp' => '0211234567']);
        User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id, 'status' => 'NONAKTIF']);
        User::factory()->create(['role' => 'admin', 'rt_id' => $rtLain->id]);

        $this->actingAs($warga)->get(route('warga.layanan.kontak'))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Warga/Layanan/Kontak')->has('pengurus', 3)
            ->where('pengurus.0.id', $ketua->id)->where('pengurus.0.whatsapp_url', 'https://wa.me/'.config('opbm.whatsapp_pendaftaran_rt15'))
            ->where('pengurus.1.id', $bendahara->id)->where('pengurus.1.whatsapp_url', 'https://wa.me/628131234567')
            ->where('pengurus.2.id', $petugas->id)->where('pengurus.2.whatsapp_url', null));
    }

    public function test_existing_schedule_remains_the_default_and_rt_updates_notify_only_its_residents(): void
    {
        [$rt, $pengurus, $warga, $rtLain, $wargaLain] = $this->pengguna();
        $this->actingAs($warga)->get('/warga/layanan/jadwal')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('jadwal.0.jam', '07:00 - 10:00')->where('jadwal.4.terpadu', true));

        $hari = app(JadwalRt::class)->baca($rt->id);
        $hari[0]['mulai'] = '08:00';
        $this->actingAs($pengurus)->put('/bendahara/operasional/jadwal', ['hari' => $hari])->assertSessionHasNoErrors();
        $this->post('/bendahara/operasional/pengumuman', [
            'judul' => 'Perubahan penjemputan', 'isi' => 'Penjemputan dimulai pukul 08.00 WIB.', 'kategori' => 'UMUM', 'is_penting' => true,
        ])->assertSessionHasNoErrors();

        $this->actingAs($warga)->get('/warga/layanan/jadwal')->assertInertia(fn (AssertableInertia $page) => $page->where('jadwal.0.jam', '08:00 - 10:00'));
        $this->get('/warga/layanan/pengumuman')->assertInertia(fn (AssertableInertia $page) => $page
            ->has('pengumuman', 1)->where('pengumuman.0.judul', 'Perubahan penjemputan'));
        $this->getJson('/warga/notifikasi')->assertJsonPath('belum_dibaca', 2);
        $notifikasi = $warga->notifications()->get()->first(fn ($item) => $item->data['tujuan'] === 'jadwal');
        $this->post('/warga/notifikasi/'.$notifikasi->id.'/buka')->assertRedirect(route('warga.layanan.jadwal'));
        $this->actingAs($wargaLain)->get('/warga/layanan/jadwal')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('jadwal.0.jam', '07:00 - 10:00'));
        $this->get('/warga/layanan/pengumuman')->assertInertia(fn (AssertableInertia $page) => $page->has('pengumuman', 0));
        $this->assertSame(0, $wargaLain->notifications()->count());
    }

    public function test_pengaduan_has_an_rt_scoped_and_ordered_follow_up(): void
    {
        [$rt, $pengurus, $warga, $rtLain, $wargaLain] = $this->pengguna();
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        $petugas = User::factory()->create(['role' => 'petugas_cash', 'rt_id' => $rt->id]);
        $this->actingAs($warga)->post('/warga/pengaduan', [
            'kategori' => 'PENGANGKUTAN', 'judul' => 'Sampah belum diambil', 'isi' => 'Sampah belum diambil pada jadwal pagi.',
        ])->assertSessionHasNoErrors();
        $item = DB::table('pengaduan_warga')->sole();
        $detail = route('bendahara.pengaduan.show', $item->id);
        $notifikasi = $pengurus->notifications()->sole();
        $this->actingAs($wargaLain)->get('/warga/pengaduan')->assertInertia(fn (AssertableInertia $page) => $page->has('pengaduan.data', 0));
        $pengurusLain = User::factory()->create(['role' => 'admin', 'rt_id' => $rtLain->id]);
        $this->actingAs($pengurusLain)->getJson(route('bendahara.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 0)->assertJsonPath('tindak_lanjut.pengaduan', 0);
        $this->post(route('bendahara.notifikasi.buka', $notifikasi->id))->assertNotFound();
        $this->get($detail)->assertNotFound();
        $this->actingAs($petugas)->getJson(route('bendahara.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 0)->assertJsonPath('tindak_lanjut.pengaduan', 0);
        $this->get($detail)->assertForbidden();
        $this->actingAs($pengurusLain)->put('/bendahara/pengaduan/'.$item->id, ['status' => 'DIPROSES', 'catatan' => 'Dicek.'])->assertNotFound();
        $this->actingAs($pengurus)->getJson(route('bendahara.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 1)->assertJsonPath('tindak_lanjut.pengaduan', 1)
            ->assertJsonPath('notifikasi.0.judul', 'Pengaduan baru: Sampah belum diambil');
        $this->post(route('bendahara.notifikasi.buka', $notifikasi->id))->assertRedirect($detail);
        $this->get($detail)->assertInertia(fn (AssertableInertia $page) => $page->where('detail', true)
            ->where('pengaduan.data.0.id', $item->id)->has('pengaduan.data.0.waktu_masuk'));
        $this->getJson(route('bendahara.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 0)->assertJsonPath('tindak_lanjut.pengaduan', 1);
        $this->actingAs($bendahara)->getJson(route('bendahara.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 1)->assertJsonPath('tindak_lanjut.pengaduan', 1);
        $this->actingAs($pengurus)->put('/bendahara/pengaduan/'.$item->id, ['status' => 'SELESAI', 'catatan' => 'Selesai.'])->assertSessionHasErrors('status');
        $this->put('/bendahara/pengaduan/'.$item->id, ['status' => 'DIPROSES', 'catatan' => 'Operator dikerahkan.'])->assertSessionHasNoErrors();
        $this->actingAs($bendahara)->getJson(route('bendahara.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 1)->assertJsonPath('tindak_lanjut.pengaduan', 0);
        $this->actingAs($pengurus);
        $this->put('/bendahara/pengaduan/'.$item->id, ['status' => 'SELESAI', 'catatan' => 'Sampah sudah diambil.'])->assertSessionHasNoErrors();
        $this->actingAs($warga)->get('/warga/pengaduan')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('pengaduan.data.0.status', 'SELESAI')->has('pengaduan.data.0.riwayat', 3));
        $this->assertSame(2, $warga->notifications()->count());

        $this->post('/warga/pengaduan', [
            'kategori' => 'PEMBAYARAN', 'judul' => 'Konfirmasi pembayaran', 'isi' => 'Pembayaran belum tercatat.',
        ])->assertSessionHas('success');
        DB::table('pengaduan_warga')->where('judul', 'Konfirmasi pembayaran')->update(['created_at' => now()->subDay()]);
        $this->actingAs($pengurus)->get('/bendahara/pengaduan')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('pengaduan.data.0.judul', 'Konfirmasi pembayaran')->where('pengaduan.data.1.status', 'SELESAI'));
    }

    public function test_reconciliation_records_the_difference_without_marking_paid_then_confirms_matching_payment(): void
    {
        [$rt, $pengurus, $warga, $rtLain, $wargaLain] = $this->pengguna();
        $keluarga = Keluarga::create(['rt_id' => $rt->id, 'nik_kk' => '1234567890123456', 'nama_kk' => 'Warga Pembayar']);
        $iuran = Iuran::create([
            'rt_id' => $rt->id, 'keluarga_id' => $keluarga->id, 'bulan' => now()->startOfMonth(), 'jenis' => 'IURAN_SAMPAH',
            'status' => 'BELUM', 'jumlah' => 20000, 'midtrans_order_id' => 'OPBM-CONTOH',
        ]);
        config(['midtrans.server_key' => 'mock-server-key', 'midtrans.is_production' => false, 'inertia.ssr.enabled' => false]);
        Http::preventStrayRequests();
        $respon = ['order_id' => 'OPBM-CONTOH', 'status_code' => '200', 'transaction_status' => 'settlement'];
        Http::fake(['*/v2/OPBM-CONTOH/status' => Http::sequence()
            ->push($respon + ['gross_amount' => '23000.00'])
            ->push($respon + ['gross_amount' => '20000.00'])]);
        $this->actingAs($pengurus)->post('/bendahara/rekonsiliasi/'.$iuran->id)->assertSessionHas('warning');

        $this->assertSame('BELUM', $iuran->refresh()->status);
        $this->get('/bendahara/rekonsiliasi?status=SELISIH')->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->has('transaksi.data', 1)->where('transaksi.data.0.midtrans', 23000)->where('transaksi.data.0.status', 'SELISIH'));
        $this->post('/bendahara/rekonsiliasi/'.$iuran->id)->assertSessionHas('success');
        $this->assertSame('LUNAS', $iuran->refresh()->status);
        $this->assertDatabaseHas('pemeriksaan_midtrans', ['iuran_id' => $iuran->id, 'hasil' => 'LUNAS', 'nominal_midtrans' => 20000]);
        $this->actingAs($wargaLain)->get('/bendahara/rekonsiliasi')->assertForbidden();
    }

    /** @return array{Rt, User, User, Rt, User} */
    private function pengguna(): array
    {
        $rt = Rt::create(['kode_rt' => '015', 'nama_rt' => 'RT Uji 15']);
        $rtLain = Rt::create(['kode_rt' => '016', 'nama_rt' => 'RT Uji 16']);

        return [
            $rt,
            User::factory()->create(['role' => 'admin', 'rt_id' => $rt->id]),
            User::factory()->create(['role' => 'warga', 'rt_id' => $rt->id]),
            $rtLain,
            User::factory()->create(['role' => 'warga', 'rt_id' => $rtLain->id]),
        ];
    }
}

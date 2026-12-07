<?php

namespace Tests\Feature;

use App\Models\Iuran;
use App\Models\Keluarga;
use App\Models\Rt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SiklusIuranTest extends TestCase
{
    use RefreshDatabase;

    public function test_bendahara_can_audit_and_cancel_a_fine_without_adding_to_active_debt(): void
    {
        [$rt, $keluarga, $warga] = $this->warga();
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        $bulan = now()->format('Y-m');

        $this->actingAs($bendahara)->post(route('bendahara.iuran.storeManual'), [
            'target_type' => 'SPECIFIC',
            'keluarga_id' => $keluarga->id,
            'jenis' => 'DENDA',
            'judul' => 'Denda uji',
            'keterangan' => 'Keterlambatan',
            'jumlah' => 10000,
            'bulan' => $bulan,
            'jatuh_tempo' => now()->addDays(2)->toDateString(),
        ])->assertSessionHasNoErrors();
        $iuran = $keluarga->iuran()->sole();

        $this->post(route('bendahara.iuran.updatePayment'), [
            'iuran_id' => $iuran->id,
            'keluarga_id' => $keluarga->id,
            'jenis' => 'DENDA',
            'bulan' => $bulan,
            'status' => 'BELUM',
            'jumlah' => 15000,
            'alasan_perubahan' => 'Nominal diperbaiki.',
        ])->assertSessionHasNoErrors();

        $aksi = route('bendahara.iuran.batal', $iuran);
        $this->post($aksi)->assertSessionHasErrors('alasan');
        $this->post($aksi, ['alasan' => 'Tagihan salah sasaran.'])->assertRedirect(route('bendahara.iuran.riwayat', $iuran));
        $this->post($aksi, ['alasan' => 'Permintaan yang dikirim ulang.'])->assertRedirect();

        $audit = $iuran->aktivitas()->get()->keyBy('aksi');
        $this->assertCount(3, $audit);
        $this->assertSame($bendahara->id, $audit['DIUBAH']->pengguna_id);
        $this->assertSame(10000.0, (float) $audit['DIUBAH']->sebelum['jumlah']);
        $this->assertSame(15000.0, (float) $audit['DIUBAH']->sesudah['jumlah']);
        $this->assertSame('Nominal diperbaiki.', $audit['DIUBAH']->alasan);
        $this->assertSame('Tagihan salah sasaran.', $audit['DIBATALKAN']->alasan);
        $this->assertFalse($keluarga->iuran()->exists());

        $this->get(route('bendahara.iuran.riwayat', $iuran))->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Bendahara/Iuran/Riwayat')->where('tagihan.status', 'DIBATALKAN')->has('aktivitas.data', 3));

        $pemberitahuan = $warga->notifications()->get()->where('data.jenis', 'TAGIHAN_DIBATALKAN')->sole();
        $tujuan = route('warga.iuran.index', ['bulan' => $bulan, 'tagihan' => $iuran->id]);
        $this->actingAs($warga)->post(route('warga.notifikasi.buka', $pemberitahuan->id))->assertRedirect($tujuan);
        $this->get($tujuan)->assertInertia(fn (AssertableInertia $page) => $page
            ->has('tagihan_aktif', 0)->where('tagihan_batal.0.jenis', 'DENDA')
            ->where('tagihan_batal.0.alasan', 'Tagihan salah sasaran.'));
        $this->post(route('warga.iuran.bayar', $iuran), ['metode' => 'CASH'])->assertNotFound();
    }

    public function test_cancellation_requires_the_correct_rt_and_an_unpaid_bill_without_pending_payment(): void
    {
        [$rt, $keluarga] = $this->warga();
        $rtLain = Rt::create(['kode_rt' => '002', 'nama_rt' => 'RT 002']);
        $orangLain = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rtLain->id]);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        $lunas = $this->tagihan($keluarga, ['status' => 'LUNAS']);
        $pending = $this->tagihan($keluarga, ['midtrans_order_id' => 'ORDER-UJI', 'snap_token' => 'tokenuji']);

        $this->actingAs($orangLain)->get(route('bendahara.iuran.riwayat', $lunas))->assertNotFound();
        $this->post(route('bendahara.iuran.batal', $pending), ['alasan' => 'Salah tagihan.'])->assertNotFound();

        foreach ([$lunas, $pending] as $iuran) {
            $this->actingAs($bendahara)->post(route('bendahara.iuran.batal', $iuran), ['alasan' => 'Salah tagihan.'])
                ->assertSessionHasErrors('alasan');
            $this->assertNull($iuran->fresh()->dibatalkan_pada);
        }
    }

    public function test_pdf_receipt_is_downloadable_only_for_paid_bills_in_the_residents_family(): void
    {
        [, $keluarga, $warga] = $this->warga();
        $lunas = $this->tagihan($keluarga, ['status' => 'LUNAS', 'tgl_bayar' => now(), 'metode' => 'CASH']);
        $belum = $this->tagihan($keluarga);
        $wargaLain = User::factory()->create();

        $this->actingAs($wargaLain)->get(route('warga.iuran.kuitansi', $lunas))->assertNotFound();
        $this->actingAs($warga)->get(route('warga.iuran.kuitansi', $belum))->assertNotFound();

        $response = $this->get(route('warga.iuran.kuitansi', $lunas))
            ->assertOk()->assertDownload('Kuitansi-OPBM-'.$lunas->id.'.pdf')
            ->assertHeader('Content-Type', 'application/pdf');
        $this->assertStringStartsWith('%PDF-', $response->getContent());
    }

    public function test_reminders_are_sent_once_before_and_once_after_the_due_date(): void
    {
        $this->travelTo(now()->setDate(2026, 12, 7)->setTime(8, 0));
        [, $keluarga, $warga] = $this->warga();
        $iuran = $this->tagihan($keluarga, ['jatuh_tempo' => '2026-12-10']);
        $lunas = $this->tagihan($keluarga, ['jatuh_tempo' => '2026-12-10', 'status' => 'LUNAS']);
        $batal = $this->tagihan($keluarga, ['jatuh_tempo' => '2026-12-10', 'dibatalkan_pada' => now()]);

        $this->artisan('opbm:ingatkan-tagihan')->expectsOutput('1 pengingat tagihan dikirim.')->assertSuccessful();
        $this->artisan('opbm:ingatkan-tagihan')->expectsOutput('0 pengingat tagihan dikirim.')->assertSuccessful();

        $this->travel(4)->days();
        $this->actingAs($warga)->getJson(route('warga.notifikasi.index'))->assertOk();
        $this->artisan('opbm:ingatkan-tagihan')->expectsOutput('0 pengingat tagihan dikirim.')->assertSuccessful();

        $notifikasi = $warga->notifications()->get()->filter(fn ($notice) => str_starts_with($notice->data['jenis'], 'JATUH_TEMPO_'));
        $this->assertCount(2, $notifikasi);
        $this->assertSame([$iuran->id], $notifikasi->pluck('data.iuran_id')->unique()->values()->all());
        $this->assertTrue($notifikasi->pluck('data.jenis')->contains('JATUH_TEMPO_LEWAT'));
        $this->assertDatabaseMissing('pengingat_iuran', ['iuran_id' => $lunas->id]);
        $this->assertDatabaseMissing('pengingat_iuran', ['iuran_id' => $batal->id]);
    }

    public function test_verified_online_payment_records_the_receipt_date_only_once(): void
    {
        config(['midtrans.server_key' => 'kunci-sandbox-untuk-tes']);
        [, $keluarga, $warga] = $this->warga();
        $iuran = $this->tagihan($keluarga, ['midtrans_order_id' => 'OPBM-UJI', 'snap_token' => 'tokenuji']);
        $gateway = [
            'order_id' => 'OPBM-UJI',
            'status_code' => '200',
            'gross_amount' => '10000.00',
            'transaction_status' => 'settlement',
            'payment_type' => 'bank_transfer',
            'settlement_time' => '2026-12-06 09:41:27',
        ];

        $this->postJson('/midtrans/webhook', [...$gateway, 'signature_key' => 'tidak-sah'])->assertForbidden();
        $this->assertSame('BELUM', $iuran->fresh()->status);

        $gateway['signature_key'] = hash('sha512', 'OPBM-UJI20010000.00kunci-sandbox-untuk-tes');
        $this->postJson('/midtrans/webhook', $gateway)->assertOk();
        $this->postJson('/midtrans/webhook', $gateway)->assertOk();

        $this->assertSame('2026-12-06 09:41:27', $iuran->fresh()->waktuPembayaran()->format('Y-m-d H:i:s'));
        $this->assertSame(1, $iuran->aktivitas()->where('aksi', 'DIVERIFIKASI')->count());
        $this->actingAs($warga)->get(route('warga.iuran.kuitansi', $iuran))->assertOk();
    }

    public function test_sandbox_checkout_can_be_confirmed_without_a_webhook_and_seen_by_bendahara(): void
    {
        config(['midtrans.is_production' => false, 'midtrans.server_key' => 'kunci-tes', 'inertia.ssr.enabled' => false]);
        Http::preventStrayRequests();
        [$rt, $keluarga, $warga] = $this->warga();
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        $wargaLain = User::factory()->create();
        $iuran = $this->tagihan($keluarga, [
            'midtrans_order_id' => 'OPBM-UJI', 'snap_token' => 'tokenuji', 'keterangan' => 'Absen ronda malam',
        ]);

        Http::fake(['https://api.sandbox.midtrans.com/v2/OPBM-UJI/status' => Http::sequence()
            ->push(['status_code' => '404'])
            ->push([
                'order_id' => 'OPBM-UJI',
                'status_code' => '200',
                'transaction_status' => 'capture',
                'gross_amount' => '10000.00',
                'payment_type' => 'credit_card',
                'fraud_status' => 'accept',
                'transaction_time' => '2026-12-06 10:31:33',
            ]),
        ]);

        $this->actingAs($wargaLain)->postJson(route('midtrans.status'), ['iuran_id' => $iuran->id])->assertForbidden();
        $this->actingAs($warga)->postJson(route('midtrans.status'), ['iuran_id' => $iuran->id])
            ->assertOk()->assertJsonPath('status', 'MENUNGGU');
        $this->assertSame('BELUM', $iuran->fresh()->status);
        $this->postJson(route('midtrans.status'), ['iuran_id' => $iuran->id])->assertJsonPath('status', 'LUNAS');
        $this->postJson(route('midtrans.status'), ['iuran_id' => $iuran->id])->assertJsonPath('status', 'LUNAS');
        Http::assertSentCount(2);

        $this->get(route('warga.iuran.kuitansi', ['id' => $iuran->id, 'lihat' => 1]))
            ->assertOk()->assertHeader('Content-Type', 'application/pdf');
        $this->get(route('warga.iuran.index'))->assertInertia(fn (AssertableInertia $page) => $page
            ->where('iuran.0.tgl_bayar', '6 Desember 2026, 10:31:33')->where('iuran.0.keterangan', 'Absen ronda malam'));
        $this->actingAs($bendahara)->get(route('bendahara.iuran.index', ['jenis' => 'DENDA']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('iuran.0.status', 'LUNAS')
                ->where('iuran.0.waktu_pembayaran', '6 Desember 2026, 10:31:33'));
    }

    public function test_historical_sandbox_settlement_time_is_recovered_without_a_second_payment_notice(): void
    {
        config(['midtrans.is_production' => false, 'midtrans.server_key' => 'kunci-tes']);
        Http::preventStrayRequests();
        [, $keluarga, $warga] = $this->warga();
        $iuran = $this->tagihan($keluarga, ['status' => 'LUNAS', 'midtrans_order_id' => 'OPBM-LAMA']);
        Http::fake(['https://api.sandbox.midtrans.com/v2/OPBM-LAMA/status' => Http::response([
            'order_id' => 'OPBM-LAMA',
            'status_code' => '200',
            'transaction_status' => 'settlement',
            'gross_amount' => '10000.00',
            'payment_type' => 'credit_card',
            'transaction_time' => '2026-12-01 09:00:00',
            'settlement_time' => '2026-12-01 09:03:45',
        ])]);

        $this->artisan('opbm:sinkron-midtrans --riwayat --sandbox')
            ->expectsOutputToContain('"waktu_dilengkapi":1')->assertSuccessful();

        $this->assertSame('2026-12-01 09:03:45', $iuran->fresh()->waktuPembayaran()->format('Y-m-d H:i:s'));
        $this->assertSame(1, $warga->notifications()->count());
    }

    public function test_legacy_billing_routes_reach_the_working_billing_flow_and_cancelled_automatic_bills_stay_cancelled(): void
    {
        [$rt, $keluarga] = $this->warga();
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);

        $this->actingAs($bendahara)->get(route('bendahara.setoran.index'))->assertRedirect(route('bendahara.iuran.index'));
        $this->post(route('bendahara.iuran.storeTagihanMassal'), [
            'jenis' => 'SUMBANGAN',
            'judul' => 'Tagihan massal uji',
            'jumlah' => 20000,
            'bulan' => now()->format('Y-m'),
        ])->assertSessionHas('success', '1 tagihan berhasil diterbitkan.');

        $iuran = $this->tagihan($keluarga, ['jenis' => 'IURAN_SAMPAH']);
        $this->post(route('bendahara.iuran.batal', $iuran), ['alasan' => 'Koreksi periode.'])->assertRedirect();
        $this->get(route('bendahara.iuran.index'))->assertOk();

        $this->assertSame(1, $keluarga->iuran()->termasukDibatalkan()->where('jenis', 'IURAN_SAMPAH')->count());
        $this->assertFalse($keluarga->iuran()->where('jenis', 'IURAN_SAMPAH')->exists());
    }

    public function test_rt_can_combine_billing_search_with_period_type_and_payment_status(): void
    {
        [$rt, $keluarga] = $this->warga();
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        $rtLain = Rt::create(['kode_rt' => '002', 'nama_rt' => 'RT 002']);
        $keluargaLain = Keluarga::create([
            'rt_id' => $rtLain->id, 'nik_kk' => '2234567890123456', 'nama_kk' => 'Keluarga Lain',
        ]);
        $dituju = $this->tagihan($keluarga, ['judul' => 'Denda rapat', 'keterangan' => 'Absen ronda 50%']);
        $dibatalkan = $this->tagihan($keluarga, ['keterangan' => 'Absen ronda', 'dibatalkan_pada' => now()]);
        $this->tagihan($keluarga, ['keterangan' => 'Absen ronda', 'status' => 'LUNAS']);
        $this->tagihan($keluarga, ['keterangan' => 'Absen ronda', 'jenis' => 'SUMBANGAN']);
        $this->tagihan($keluarga, ['keterangan' => 'Absen ronda', 'bulan' => now()->startOfMonth()->subMonth()]);
        $this->tagihan($keluargaLain, ['keterangan' => 'Absen ronda']);
        $filter = ['bulan' => now()->format('Y-m'), 'jenis' => 'DENDA', 'status' => 'BELUM'];

        foreach (['ABSEN RONDA', 'Keluarga Uji', 'Warga Uji', '1234567890123456', 'Denda rapat', '50%'] as $kata) {
            $this->actingAs($bendahara)->get(route('bendahara.iuran.index', $filter + ['q' => $kata]))
                ->assertInertia(fn (AssertableInertia $page) => $page->has('iuran', 1)
                    ->where('iuran.0.id', $dituju->id)->where('pencarian', $kata)->where('filter_status', 'BELUM'));
        }

        $this->get(route('bendahara.iuran.index', $filter + ['q' => '___']))->assertInertia(fn (AssertableInertia $page) => $page->has('iuran', 0));
        $this->get(route('bendahara.iuran.index', ['status' => 'DIBATALKAN'] + $filter))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('iuran', 1)
                ->where('iuran.0.id', $dibatalkan->id)->where('iuran.0.status', 'DIBATALKAN'));
        $this->get(route('bendahara.iuran.index', ['status' => 'invalid']))->assertSessionHasErrors('status');
    }

    public function test_resident_month_shortcuts_do_not_skip_shorter_months_and_invalid_periods_are_rejected(): void
    {
        $this->travelTo(now()->setDate(2026, 3, 31)->setTime(12, 0));
        [, , $warga] = $this->warga();
        $this->actingAs($warga)->get(route('warga.iuran.index', ['bulan' => '2026-02']))
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Warga/Iuran/Index')
                ->where('bulan', '2026-02')
                ->where('daftar_bulan', ['2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03']));

        $this->getJson(route('warga.iuran.index', ['bulan' => '2026-13']))->assertUnprocessable()->assertJsonValidationErrors('bulan');
    }

    private function warga(): array
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $keluarga = Keluarga::create([
            'rt_id' => $rt->id,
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

        return [$rt, $keluarga, User::factory()->create(['anggota_id' => $anggota->id])];
    }

    private function tagihan(Keluarga $keluarga, array $atribut = []): Iuran
    {
        return $keluarga->iuran()->create([
            'rt_id' => $keluarga->rt_id,
            'jenis' => 'DENDA',
            'bulan' => now()->startOfMonth(),
            'jumlah' => 10000,
            'status' => 'BELUM',
            ...$atribut,
        ]);
    }
}

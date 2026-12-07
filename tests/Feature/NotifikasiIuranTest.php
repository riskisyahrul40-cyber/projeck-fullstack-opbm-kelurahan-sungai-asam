<?php

namespace Tests\Feature;

use App\Models\Keluarga;
use App\Models\Rt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class NotifikasiIuranTest extends TestCase
{
    use RefreshDatabase;

    public function test_bendahara_can_issue_and_edit_a_fine_and_only_the_target_account_is_notified(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        [$keluarga, $warga] = $this->keluargaDenganAkun($rt, '1234567890123456');
        $anggota = $keluarga->anggota()->create([
            'nik' => '1234567890123457',
            'nama' => 'Anggota Uji',
            'hubungan' => 'ANAK',
        ]);
        $akunAnggota = User::factory()->create(['anggota_id' => $anggota->id]);
        [, $wargaLain] = $this->keluargaDenganAkun($rt, '1234567890123458');
        $input = [
            'target_type' => 'SPECIFIC',
            'keluarga_id' => $keluarga->id,
            'jenis' => 'DENDA',
            'judul' => 'Denda Iuran',
            'jumlah' => 10000,
            'keterangan' => 'Pembayaran terlambat.',
            'bulan' => now()->format('Y-m'),
            'referensi_penerbitan' => str_repeat('a', 32),
        ];

        $this->actingAs($bendahara)->post(route('bendahara.iuran.storeManual'), $input)->assertSessionHasNoErrors();
        $this->post(route('bendahara.iuran.storeManual'), $input)
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success', 'Denda dari pengiriman ini sudah diterbitkan.');
        $denda = $keluarga->iuran()->sole();
        $this->assertSame('DENDA_BARU', $warga->notifications()->sole()->data['jenis']);

        $edit = [
            ...$input,
            'iuran_id' => $denda->id,
            'jumlah' => 15000,
            'keterangan' => 'Nominal denda disesuaikan.',
            'status' => 'BELUM',
        ];
        $this->post(route('bendahara.iuran.updatePayment'), $edit)->assertSessionHasNoErrors();
        $this->post(route('bendahara.iuran.updatePayment'), $edit)->assertSessionHasNoErrors();

        $data = $warga->notifications()->get()->pluck('data')->keyBy('jenis');
        $this->assertCount(2, $data);
        $this->assertSame(15000, $data['DENDA_DIUBAH']['jumlah']);
        $this->assertSame('Nominal denda disesuaikan.', $data['DENDA_DIUBAH']['catatan']);
        $this->assertSame(0, $wargaLain->notifications()->count());
        $this->assertSame(0, $akunAnggota->notifications()->count());
    }

    public function test_new_bill_and_both_payment_decisions_are_saved_for_the_resident(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        [$keluarga, $warga] = $this->keluargaDenganAkun($rt, '1234567890123456');
        $iuran = $keluarga->iuran()->create([
            'jenis' => 'IURAN_SAMPAH',
            'bulan' => now()->startOfMonth(),
            'jumlah' => 20000,
            'status' => 'MENUNGGU_VERIFIKASI',
        ]);

        $this->actingAs($bendahara)->post(route('bendahara.iuran.verifikasi', $iuran), [
            'action' => 'TOLAK',
        ])->assertSessionHasErrors('catatan');
        $this->post(route('bendahara.iuran.verifikasi', $iuran), [
            'action' => 'TOLAK',
            'catatan' => 'Bukti pembayaran tidak terbaca.',
        ])->assertSessionHasNoErrors();
        $this->post(route('bendahara.setoran.verifikasi', $iuran), ['action' => 'APPROVE'])->assertSessionHasNoErrors();
        $this->post(route('bendahara.setoran.verifikasi', $iuran), ['action' => 'APPROVE'])->assertSessionHasNoErrors();

        $data = $warga->notifications()->get()->pluck('data')->keyBy('jenis');
        $this->assertCount(3, $data);
        $this->assertSame('Tagihan baru', $data['TAGIHAN_BARU']['judul']);
        $this->assertSame('Bukti pembayaran tidak terbaca.', $data['PEMBAYARAN_DITOLAK']['catatan']);
        $this->assertSame('Pembayaran diverifikasi', $data['PEMBAYARAN_DIVERIFIKASI']['judul']);
        $this->assertSame('LUNAS', $iuran->fresh()->status);
    }

    public function test_two_identical_fines_in_one_month_are_separate_bills_and_can_be_paid_separately(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        [$keluarga, $warga] = $this->keluargaDenganAkun($rt, '1234567890123456');
        $input = [
            'target_type' => 'SPECIFIC',
            'keluarga_id' => $keluarga->id,
            'jenis' => 'DENDA',
            'judul' => 'Denda Iuran',
            'jumlah' => 10000,
            'keterangan' => 'Pembayaran terlambat.',
            'bulan' => now()->format('Y-m'),
        ];
        $referensiPertama = str_repeat('a', 32);
        $referensiKedua = str_repeat('b', 32);

        $this->actingAs($bendahara)->post(route('bendahara.iuran.storeManual'), [
            ...$input, 'referensi_penerbitan' => $referensiPertama,
        ])->assertSessionHas('success', '1 denda berhasil diterbitkan.');
        $this->post(route('bendahara.iuran.storeManual'), [
            ...$input, 'referensi_penerbitan' => $referensiKedua,
        ])->assertRedirect(route('bendahara.iuran.index', ['bulan' => $input['bulan'], 'jenis' => 'DENDA']))
            ->assertSessionHas('success', '1 denda berhasil diterbitkan.');

        $dendaPertama = $keluarga->iuran()->where('referensi_penerbitan', $referensiPertama)->sole();
        $dendaKedua = $keluarga->iuran()->where('referensi_penerbitan', $referensiKedua)->sole();
        $this->assertEqualsCanonicalizing(
            [$dendaPertama->id, $dendaKedua->id],
            $warga->notifications()->get()->pluck('data.iuran_id')->all(),
        );

        $this->post(route('bendahara.iuran.updatePayment'), [
            ...$input,
            'iuran_id' => $dendaKedua->id,
            'status' => 'LUNAS',
            'metode' => 'CASH',
        ])->assertSessionHasNoErrors();

        $this->assertSame('BELUM', $dendaPertama->fresh()->status);
        $this->assertSame('LUNAS', $dendaKedua->fresh()->status);
    }

    public function test_the_bell_lists_only_the_signed_in_residents_notifications_and_opens_the_correct_bill(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        [$keluarga, $warga] = $this->keluargaDenganAkun($rt, '1234567890123456');
        [, $wargaLain] = $this->keluargaDenganAkun($rt, '1234567890123457');
        $iuran = $keluarga->iuran()->create([
            'jenis' => 'IURAN_SAMPAH',
            'bulan' => now()->subMonthNoOverflow()->startOfMonth(),
            'jumlah' => 20000,
            'status' => 'BELUM',
        ]);
        $notifikasi = $warga->notifications()->sole();
        $buka = route('warga.notifikasi.buka', $notifikasi->id);
        $tujuan = route('warga.iuran.index', ['bulan' => $iuran->bulan->format('Y-m'), 'tagihan' => $iuran->id]);

        $this->getJson(route('warga.notifikasi.index'))->assertUnauthorized();
        $this->actingAs($wargaLain)->getJson(route('warga.notifikasi.index'))->assertJsonCount(0, 'notifikasi');
        $this->post($buka)->assertNotFound();
        $this->assertNull($notifikasi->fresh()->read_at);

        $this->actingAs($warga)->getJson(route('warga.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 1)
            ->assertJsonPath('notifikasi.0.iuran_id', $iuran->id);
        $this->post($buka)->assertRedirect($tujuan);
        $this->getJson(route('warga.notifikasi.index'))
            ->assertJsonPath('belum_dibaca', 0)
            ->assertJsonPath('notifikasi.0.dibaca', true);
        $this->get($tujuan)->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Warga/Iuran/Index')
            ->where('tagihan_fokus', $iuran->id));
    }

    public function test_bendahara_cannot_send_a_fine_or_verify_payment_for_another_rt(): void
    {
        $rt = Rt::create(['kode_rt' => '001', 'nama_rt' => 'RT 001']);
        $rtLain = Rt::create(['kode_rt' => '002', 'nama_rt' => 'RT 002']);
        $bendahara = User::factory()->create(['role' => 'bendahara', 'rt_id' => $rt->id]);
        [$keluarga, $warga] = $this->keluargaDenganAkun($rtLain, '1234567890123456');
        $iuran = $keluarga->iuran()->create([
            'jenis' => 'IURAN_SAMPAH',
            'bulan' => now()->startOfMonth(),
            'jumlah' => 20000,
            'status' => 'MENUNGGU_VERIFIKASI',
        ]);

        $this->actingAs($bendahara)->post(route('bendahara.iuran.storeManual'), [
            'target_type' => 'SPECIFIC',
            'keluarga_id' => $keluarga->id,
            'jenis' => 'DENDA',
            'judul' => 'Denda Iuran',
            'jumlah' => 10000,
            'keterangan' => 'Pembayaran terlambat.',
            'bulan' => now()->format('Y-m'),
        ])->assertNotFound();
        $this->post(route('bendahara.iuran.verifikasi', $iuran), ['action' => 'APPROVE'])->assertNotFound();

        $this->assertSame('MENUNGGU_VERIFIKASI', $iuran->fresh()->status);
        $this->assertSame(1, $warga->notifications()->count());
    }

    private function keluargaDenganAkun(Rt $rt, string $nik): array
    {
        $keluarga = Keluarga::create([
            'rt_id' => $rt->id,
            'nik_kk' => $nik,
            'nama_kk' => 'Keluarga Uji',
            'status' => 'AKTIF',
        ]);
        $anggota = $keluarga->anggota()->create([
            'nik' => $nik,
            'nama' => 'Warga Uji',
            'hubungan' => 'KEPALA_KELUARGA',
            'peran' => 'KEPALA_KELUARGA',
        ]);

        return [$keluarga, User::factory()->create(['anggota_id' => $anggota->id])];
    }
}

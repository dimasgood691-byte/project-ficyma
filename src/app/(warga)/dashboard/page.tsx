import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CalendarClock, Gift, MapPin, PlusCircle, Scale, Wallet } from 'lucide-react';
import { db } from '@/prisma/db';
import { getWasteTypeLabel } from '@/lib/constants';
import { formatDateID, formatRupiah, formatWeight } from '@/lib/format';
import { getCurrentUser } from '@/lib/session';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CancelPickupButton } from '@/components/warga/CancelPickupButton';

export const instant = false;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ lapor?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role === 'petugas') {
    redirect('/petugas');
  }

  const params = await searchParams;

  const [pickups, wastePrices] = await Promise.all([
    db.orm.public.PickupRequest.where((p) => p.userId.eq(user.id))
      .orderBy((p) => p.createdAt.desc())
      .limit(10)
      .all(),
    db.orm.public.WastePrice.orderBy((w) => w.pricePerKg.desc()).all(),
  ]);

  const waitingCount = pickups.filter((p) => p.status === 'menunggu_petugas').length;
  const completedCount = pickups.filter((p) => p.status === 'selesai').length;

  return (
    <div className="space-y-6">
      {params.lapor === 'sukses' ? (
        <AlertBanner
          variant="success"
          message="Laporan penjemputan sampah berhasil dikirim dan masuk ke antrean petugas."
        />
      ) : null}

      <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#5A6860]">Halo, {user.name}</p>
            <p className="font-display text-xs font-semibold uppercase tracking-wide text-[#4A7C59]">
              Saldo Digital Aktif
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1A221E] tabular-nums sm:text-4xl">
              {formatRupiah(user.walletBalance)}
            </h1>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/lapor"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#2E7D32] px-5 font-display text-sm font-semibold text-white transition-colors hover:bg-[#246628]"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Laporkan Sampah</span>
            </Link>
            <Link
              href="/reward"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D9E2DC] bg-[#EDF6EF] px-4 font-display text-sm font-semibold text-[#1B5E20] transition-colors hover:bg-[#DCECE0]"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>Tukar Reward</span>
            </Link>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#D9E2DC] pt-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#F5F7F6] px-3.5 py-3">
            <p className="text-xs font-medium text-[#5A6860]">Menunggu Petugas</p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#1A221E] tabular-nums">
              {waitingCount}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F5F7F6] px-3.5 py-3">
            <p className="text-xs font-medium text-[#5A6860]">Setoran Selesai</p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#2E7D32] tabular-nums">
              {completedCount}
            </p>
          </div>
          <Link
            href="/riwayat"
            className="col-span-2 flex min-h-[44px] items-center justify-between rounded-2xl bg-[#EDF6EF] px-3.5 py-3 transition-colors hover:bg-[#DCECE0] sm:col-span-1"
          >
            <div>
              <p className="font-display text-xs font-semibold text-[#1E5031]">Riwayat Mutasi</p>
              <p className="text-xs text-[#5A6860]">Lihat kredit & debit</p>
            </div>
            <Wallet className="h-5 w-5 text-[#2E7D32]" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#1A221E]">
            Tarif Sampah per Kilogram
          </h2>
          <Link
            href="/lapor"
            className="font-display text-xs font-semibold text-[#2E7D32] hover:underline"
          >
            Ajukan jemputan
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {wastePrices.map((rate) => (
            <div
              key={rate.id}
              className="flex items-center justify-between rounded-2xl border border-[#D9E2DC] bg-white px-4 py-3.5"
            >
              <div>
                <p className="font-display text-sm font-semibold text-[#1A221E]">
                  {rate.label || getWasteTypeLabel(rate.wasteType)}
                </p>
                <p className="font-mono text-xs text-[#5A6860]">{rate.wasteType}</p>
              </div>
              <p className="font-display text-base font-bold text-[#2E7D32] tabular-nums">
                {formatRupiah(rate.pricePerKg)}/kg
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#1A221E]">
          Laporan Penjemputan Terbaru
        </h2>

        {pickups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9E2DC] bg-white p-6 text-center">
            <p className="font-display text-base font-semibold text-[#1A221E]">
              Belum ada laporan penjemputan
            </p>
            <p className="mt-1 text-sm text-[#5A6860]">
              Mulai laporkan sampah terpilah Anda agar petugas dapat segera menjemput dan menimbang.
            </p>
            <div className="mt-4">
              <Link
                href="/lapor"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2E7D32] px-5 font-display text-sm font-semibold text-white hover:bg-[#246628]"
              >
                Buat Laporan Pertama
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {pickups.map((pickup) => (
              <article
                key={pickup.id}
                className="rounded-2xl border border-[#D9E2DC] bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-[#5A6860]">
                        #{pickup.id}
                      </span>
                      <StatusBadge status={pickup.status} />
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-[#1A221E]">
                      {getWasteTypeLabel(pickup.wasteType, pickup.customWasteNote)}
                    </h3>
                  </div>

                  {pickup.status === 'selesai' && pickup.totalValue !== null ? (
                    <div className="text-right">
                      <p className="text-xs text-[#5A6860]">Nilai Masuk</p>
                      <p className="font-display text-base font-bold text-[#2E7D32] tabular-nums">
                        +{formatRupiah(pickup.totalValue)}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-[#5A6860]">
                  <p className="flex items-center gap-2">
                    <Scale className="h-3.5 w-3.5 shrink-0 text-[#4A7C59]" aria-hidden="true" />
                    <span className="tabular-nums">
                      Estimasi: {formatWeight(pickup.estimatedWeight)}
                      {pickup.actualWeight
                        ? ` | Aktual: ${formatWeight(pickup.actualWeight)}`
                        : ''}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarClock
                      className="h-3.5 w-3.5 shrink-0 text-[#4A7C59]"
                      aria-hidden="true"
                    />
                    <span>
                      {formatDateID(pickup.pickupDate)} ({pickup.timeSlot})
                    </span>
                  </p>
                  {pickup.addressSnapshot ? (
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4A7C59]"
                        aria-hidden="true"
                      />
                      <span>{pickup.addressSnapshot}</span>
                    </p>
                  ) : null}
                </div>

                {pickup.status === 'menunggu_petugas' ? (
                  <div className="mt-4 flex justify-end border-t border-[#D9E2DC] pt-3">
                    <CancelPickupButton pickupId={pickup.id} />
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, CalendarClock, MapPin, Phone, User } from 'lucide-react';
import { db } from '@/prisma/db';
import { getWasteTypeLabel } from '@/lib/constants';
import { formatDateID, formatDateTimeID, formatRupiah, formatWeight } from '@/lib/format';
import { getCurrentUser } from '@/lib/session';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { WeighingForm } from '@/components/petugas/WeighingForm';

export default async function PetugasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role !== 'petugas' && user.role !== 'admin') {
    redirect('/dashboard');
  }

  const { id } = await params;
  const pickupId = Number(id);
  if (!Number.isInteger(pickupId) || pickupId <= 0) {
    notFound();
  }

  const [pickup, wastePrices] = await Promise.all([
    db.orm.public.PickupRequest.where((p) => p.id.eq(pickupId))
      .include('user', (u) => u.select('id', 'name', 'phone'))
      .include('address', (a) => a.select('label', 'fullAddress', 'notes'))
      .first(),
    db.orm.public.WastePrice.select('wasteType', 'label', 'pricePerKg').all(),
  ]);

  if (!pickup) {
    notFound();
  }

  const addressText =
    pickup.addressSnapshot ||
    (pickup.address
      ? `[${pickup.address.label}] ${pickup.address.fullAddress}${pickup.address.notes ? ` (${pickup.address.notes})` : ''}`
      : 'Alamat tidak tersedia');

  return (
    <div className="space-y-5">
      <Link
        href="/petugas"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 font-display text-sm font-semibold text-[#2E7D32] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Antrean</span>
      </Link>

      <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-medium text-[#5A6860]">#{pickup.id}</span>
            <StatusBadge status={pickup.status} />
          </div>
          <p className="text-xs text-[#5A6860] tabular-nums">
            Estimasi awal: {formatWeight(pickup.estimatedWeight)}
          </p>
        </div>

        <h1 className="mt-2 font-display text-xl font-bold text-[#1A221E]">
          {getWasteTypeLabel(pickup.wasteType, pickup.customWasteNote)}
        </h1>

        <div className="mt-4 space-y-2 border-t border-[#D9E2DC] pt-4 text-sm text-[#5A6860]">
          <p className="flex items-center gap-2.5 text-[#1A221E]">
            <User className="h-4 w-4 shrink-0 text-[#4A7C59]" aria-hidden="true" />
            <span className="font-semibold">{pickup.user?.name ?? 'Warga'}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-[#4A7C59]" aria-hidden="true" />
            <span>{pickup.user?.phone ?? '-'}</span>
          </p>
          <p className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4A7C59]" aria-hidden="true" />
            <span>{addressText}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <CalendarClock className="h-4 w-4 shrink-0 text-[#4A7C59]" aria-hidden="true" />
            <span>
              {formatDateID(pickup.pickupDate)} ({pickup.timeSlot})
            </span>
          </p>
        </div>
      </section>

      {pickup.status === 'menunggu_petugas' ? (
        <WeighingForm
          pickupId={pickup.id}
          initialWasteType={pickup.wasteType}
          initialCustomNote={pickup.customWasteNote}
          initialEstimatedWeight={pickup.estimatedWeight}
          wastePrices={wastePrices}
        />
      ) : (
        <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-[#1A221E]">
            Ringkasan Penimbangan
          </h2>
          {pickup.status === 'selesai' ? (
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A6860]">Berat Aktual</dt>
                <dd className="font-display font-semibold text-[#1A221E] tabular-nums">
                  {formatWeight(pickup.actualWeight)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A6860]">Tarif Diterapkan</dt>
                <dd className="font-display font-semibold text-[#1A221E] tabular-nums">
                  {pickup.appliedPrice !== null ? `${formatRupiah(pickup.appliedPrice)}/kg` : '-'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#D9E2DC] pt-2.5">
                <dt className="font-display font-semibold text-[#1A221E]">
                  Saldo Masuk ke Warga
                </dt>
                <dd className="font-display text-lg font-bold text-[#2E7D32] tabular-nums">
                  {pickup.totalValue !== null ? formatRupiah(pickup.totalValue) : '-'}
                </dd>
              </div>
              {pickup.completedAt ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#5A6860]">Waktu Selesai</dt>
                  <dd className="text-[#5A6860]">{formatDateTimeID(pickup.completedAt)}</dd>
                </div>
              ) : null}
            </dl>
          ) : (
            <p className="mt-2 text-sm text-[#5A6860]">
              Laporan ini telah dibatalkan oleh warga dan tidak dapat diproses ulang.
            </p>
          )}
        </section>
      )}
    </div>
  );
}

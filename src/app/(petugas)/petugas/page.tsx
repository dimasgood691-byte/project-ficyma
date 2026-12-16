import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { getCurrentUser } from '@/lib/session';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { PetugasQueueTabs, type PetugasQueueItem } from '@/components/petugas/PetugasQueueTabs';

export const instant = false;

export default async function PetugasDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ selesai?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role !== 'petugas' && user.role !== 'admin') {
    redirect('/dashboard');
  }

  const params = await searchParams;

  const pickups = await db.orm.public.PickupRequest.include('user', (u) =>
    u.select('id', 'name', 'phone'),
  )
    .include('address', (a) => a.select('label', 'fullAddress', 'notes'))
    .orderBy([(p) => p.pickupDate.asc(), (p) => p.createdAt.desc()])
    .all();

  const items: PetugasQueueItem[] = pickups.map((p) => {
    const fallbackAddress = p.address
      ? `[${p.address.label}] ${p.address.fullAddress}${p.address.notes ? ` (${p.address.notes})` : ''}`
      : null;
    return {
      id: p.id,
      wasteType: p.wasteType,
      customWasteNote: p.customWasteNote,
      addressSnapshot: p.addressSnapshot,
      estimatedWeight: p.estimatedWeight,
      actualWeight: p.actualWeight,
      totalValue: p.totalValue,
      pickupDateIso: p.pickupDate.toISOString(),
      timeSlot: p.timeSlot,
      status: p.status,
      citizenName: p.user?.name ?? 'Warga',
      citizenPhone: p.user?.phone ?? '-',
      fallbackAddress,
    };
  });

  const waitingCount = items.filter((i) => i.status === 'menunggu_petugas').length;

  return (
    <div className="space-y-5">
      {params.selesai ? (
        <AlertBanner
          variant="success"
          message={`Penimbangan laporan #${params.selesai} selesai. Saldo warga telah ditambahkan secara otomatis.`}
        />
      ) : null}

      <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5">
        <p className="text-sm font-medium text-[#5A6860]">Petugas: {user.name}</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-2xl font-bold text-[#1A221E]">
            Antrean Penjemputan
          </h1>
          <p className="font-display text-sm font-semibold text-[#2E7D32] tabular-nums">
            {waitingCount} menunggu dijemput
          </p>
        </div>
      </section>

      <PetugasQueueTabs items={items} />
    </div>
  );
}

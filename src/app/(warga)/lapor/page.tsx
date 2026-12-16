import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { getCurrentUser } from '@/lib/session';
import { PickupReportForm } from '@/components/warga/PickupReportForm';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default async function LaporPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role === 'petugas') {
    redirect('/petugas');
  }

  const [rawAddresses, wastePrices] = await Promise.all([
    db.orm.public.UserAddress.where((a) => a.userId.eq(user.id))
      .orderBy((a) => a.createdAt.asc())
      .select('id', 'label', 'fullAddress', 'notes', 'isDefault')
      .all(),
    db.orm.public.WastePrice.select('wasteType', 'label', 'pricePerKg').all(),
  ]);

  const addresses = [...rawAddresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#1A221E]">Laporkan Sampah</h1>
        <p className="text-sm text-[#5A6860]">
          Isi kategori sampah, perkiraan berat, serta alamat dan waktu penjemputan yang diinginkan.
        </p>
      </div>

      <PickupReportForm
        addresses={addresses}
        wastePrices={wastePrices}
        minDate={getTodayDateString()}
      />
    </div>
  );
}

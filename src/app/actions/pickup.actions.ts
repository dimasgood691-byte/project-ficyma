'use server';

import { and } from '@prisma/orm-postgres/orm-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { PICKUP_TIME_SLOTS, WASTE_TYPE_OPTIONS, getWasteTypeLabel } from '@/lib/constants';
import { formatWeight } from '@/lib/format';
import { getSession } from '@/lib/session';

export interface PickupActionState {
  error?: string;
  success?: string;
}

const VALID_WASTE_TYPES = new Set<string>(WASTE_TYPE_OPTIONS.map((w) => w.value));
const VALID_TIME_SLOTS = new Set<string>(PICKUP_TIME_SLOTS);

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function createPickupRequestAction(
  _prevState: PickupActionState,
  formData: FormData,
): Promise<PickupActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  if (session.role === 'petugas') {
    return { error: 'Akun petugas tidak dapat membuat laporan jemputan warga.' };
  }

  const wasteType = String(formData.get('wasteType') ?? '').trim();
  const customWasteNoteRaw = String(formData.get('customWasteNote') ?? '').trim();
  const estimatedWeightRaw = String(formData.get('estimatedWeight') ?? '').replace(',', '.');
  const addressIdRaw = Number(formData.get('addressId'));
  const pickupDateStr = String(formData.get('pickupDate') ?? '').trim();
  const timeSlot = String(formData.get('timeSlot') ?? '').trim();

  if (!VALID_WASTE_TYPES.has(wasteType)) {
    return { error: 'Pilih jenis sampah yang valid.' };
  }

  const customWasteNote = wasteType === 'lainnya' ? customWasteNoteRaw : null;
  if (wasteType === 'lainnya' && !customWasteNote) {
    return { error: 'Mohon isi keterangan jenis sampah lainnya.' };
  }

  const estimatedWeight = Number(estimatedWeightRaw);
  if (!Number.isFinite(estimatedWeight) || estimatedWeight <= 0 || estimatedWeight > 1000) {
    return { error: 'Perkiraan berat harus lebih dari 0 kg dan maksimal 1.000 kg.' };
  }

  if (!Number.isInteger(addressIdRaw) || addressIdRaw <= 0) {
    return { error: 'Pilih alamat penjemputan terlebih dahulu.' };
  }

  if (!pickupDateStr || pickupDateStr < getTodayDateString()) {
    return { error: 'Tanggal penjemputan minimal hari ini.' };
  }

  if (!VALID_TIME_SLOTS.has(timeSlot)) {
    return { error: 'Pilih slot waktu penjemputan yang tersedia.' };
  }

  const address = await db.orm.public.UserAddress.where((a) =>
    and(a.id.eq(addressIdRaw), a.userId.eq(session.userId)),
  ).first();

  if (!address) {
    return { error: 'Alamat penjemputan tidak ditemukan pada akun Anda.' };
  }

  const addressSnapshot = address.notes
    ? `[${address.label}] ${address.fullAddress} (${address.notes})`
    : `[${address.label}] ${address.fullAddress}`;

  const pickupDate = new Date(`${pickupDateStr}T00:00:00.000Z`);

  await db.orm.public.PickupRequest.create({
    userId: session.userId,
    addressId: address.id,
    wasteType,
    customWasteNote,
    addressSnapshot,
    estimatedWeight: estimatedWeight.toFixed(2),
    pickupDate,
    timeSlot,
    status: 'menunggu_petugas',
  });

  revalidatePath('/dashboard');
  revalidatePath('/lapor');
  revalidatePath('/petugas');
  redirect('/dashboard?lapor=sukses');
}

export async function cancelPickupRequestAction(pickupId: number): Promise<PickupActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  try {
    await db.transaction(async (tx) => {
      const pickup = await tx.orm.public.PickupRequest.where((p) =>
        and(p.id.eq(pickupId), p.userId.eq(session.userId)),
      )
        .forUpdate()
        .first();

      if (!pickup) {
        throw new Error('Laporan penjemputan tidak ditemukan.');
      }
      if (pickup.status !== 'menunggu_petugas') {
        throw new Error('Hanya laporan berstatus menunggu petugas yang dapat dibatalkan.');
      }

      await tx.orm.public.PickupRequest.where((p) => p.id.eq(pickup.id)).update({
        status: 'dibatalkan',
      });
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Gagal membatalkan laporan.' };
  }

  revalidatePath('/dashboard');
  revalidatePath('/petugas');
  return { success: 'Laporan penjemputan dibatalkan.' };
}

export async function completePickupRequestAction(
  _prevState: PickupActionState,
  formData: FormData,
): Promise<PickupActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  if (session.role !== 'petugas' && session.role !== 'admin') {
    return { error: 'Akses ditolak. Hanya petugas yang dapat menyelesaikan penimbangan.' };
  }

  const pickupId = Number(formData.get('pickupId'));
  const wasteType = String(formData.get('wasteType') ?? '').trim();
  const customWasteNoteRaw = String(formData.get('customWasteNote') ?? '').trim();
  const actualWeightRaw = String(formData.get('actualWeight') ?? '').replace(',', '.');
  const actualWeight = Number(actualWeightRaw);

  if (!Number.isInteger(pickupId) || pickupId <= 0) {
    return { error: 'ID laporan penjemputan tidak valid.' };
  }
  if (!VALID_WASTE_TYPES.has(wasteType)) {
    return { error: 'Jenis sampah tidak valid.' };
  }
  if (!Number.isFinite(actualWeight) || actualWeight <= 0 || actualWeight > 5000) {
    return { error: 'Berat aktual harus lebih dari 0 kg.' };
  }

  const customWasteNote = wasteType === 'lainnya' ? customWasteNoteRaw || null : null;

  try {
    await db.transaction(async (tx) => {
      const pickup = await tx.orm.public.PickupRequest.where((p) => p.id.eq(pickupId))
        .forUpdate()
        .first();

      if (!pickup) {
        throw new Error('Laporan penjemputan tidak ditemukan.');
      }

      if (pickup.status !== 'menunggu_petugas') {
        throw new Error('Laporan ini sudah diproses dan tidak dapat diselesaikan ulang.');
      }

      const priceRow = await tx.orm.public.WastePrice.where((w) =>
        w.wasteType.eq(wasteType),
      ).first();

      if (!priceRow) {
        throw new Error('Tarif sampah untuk kategori ini belum tersedia.');
      }

      const appliedPrice = priceRow.pricePerKg;
      const totalValue = Math.round(actualWeight * appliedPrice);

      if (totalValue <= 0) {
        throw new Error('Nilai ekonomi hasil penimbangan harus lebih dari Rp0.');
      }

      const citizen = await tx.orm.public.User.where((u) => u.id.eq(pickup.userId))
        .forUpdate()
        .first();

      if (!citizen) {
        throw new Error('Akun warga pemilik laporan tidak ditemukan.');
      }

      const newBalance = citizen.walletBalance + totalValue;
      const finalCustomNote =
        wasteType === 'lainnya' ? customWasteNote ?? pickup.customWasteNote : null;
      const label = getWasteTypeLabel(wasteType, finalCustomNote);

      await tx.orm.public.PickupRequest.where((p) => p.id.eq(pickup.id)).update({
        status: 'selesai',
        officerId: session.userId,
        wasteType,
        customWasteNote: finalCustomNote,
        actualWeight: actualWeight.toFixed(2),
        appliedPrice,
        totalValue,
        completedAt: new Date(),
      });

      await tx.orm.public.User.where((u) => u.id.eq(citizen.id)).update({
        walletBalance: newBalance,
      });

      await tx.orm.public.WalletTransaction.create({
        userId: citizen.id,
        type: 'credit',
        source: 'setoran_sampah',
        amount: totalValue,
        balanceAfter: newBalance,
        referenceId: String(pickup.id),
        description: `Setoran ${label} (${formatWeight(actualWeight)})`,
      });
    });
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Gagal menyelesaikan penimbangan.',
    };
  }

  revalidatePath('/petugas');
  revalidatePath(`/petugas/${pickupId}`);
  revalidatePath('/dashboard');
  revalidatePath('/riwayat');
  redirect(`/petugas?selesai=${pickupId}`);
}

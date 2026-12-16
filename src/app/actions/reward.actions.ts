'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { formatRupiah } from '@/lib/format';
import { getSession } from '@/lib/session';

export interface RewardActionState {
  error?: string;
  success?: string;
}

const MIN_CASHOUT = 10000;

export async function redeemRewardAction(
  _prevState: RewardActionState,
  formData: FormData,
): Promise<RewardActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  if (session.role === 'petugas') {
    return { error: 'Fitur penukaran reward hanya tersedia untuk akun warga.' };
  }

  const mode = String(formData.get('mode') ?? 'catalog').trim();
  const destinationInfo = String(formData.get('destinationInfo') ?? '').trim();

  try {
    let redemptionTitle = '';
    let redemptionAmount = 0;

    await db.transaction(async (tx) => {
      const user = await tx.orm.public.User.where((u) => u.id.eq(session.userId))
        .forUpdate()
        .first();

      if (!user) {
        throw new Error('Akun tidak ditemukan.');
      }

      let rewardId: number | null = null;
      let redemptionType = 'cashout';
      let title = '';
      let amount = 0;

      if (mode === 'cashout') {
        const rawAmount = Number(String(formData.get('amount') ?? '').replace(/\D/g, ''));
        if (!Number.isInteger(rawAmount) || rawAmount < MIN_CASHOUT) {
          throw new Error(`Minimal tarik saldo adalah ${formatRupiah(MIN_CASHOUT)}.`);
        }
        if (!destinationInfo || destinationInfo.length < 6) {
          throw new Error('Masukkan nomor rekening atau e-wallet tujuan dengan lengkap.');
        }
        redemptionType = 'cashout';
        title = 'Tarik Saldo Digital';
        amount = rawAmount;
      } else {
        const parsedRewardId = Number(formData.get('rewardId'));
        if (!Number.isInteger(parsedRewardId) || parsedRewardId <= 0) {
          throw new Error('Pilih item reward yang valid.');
        }

        const reward = await tx.orm.public.Reward.where((r) =>
          r.id.eq(parsedRewardId),
        ).first();

        if (!reward || !reward.isActive) {
          throw new Error('Reward tidak tersedia atau sudah tidak aktif.');
        }

        if (reward.category === 'cashout' && (!destinationInfo || destinationInfo.length < 6)) {
          throw new Error('Masukkan nomor e-wallet atau rekening tujuan untuk penarikan.');
        }

        rewardId = reward.id;
        redemptionType = reward.category;
        title = reward.title;
        amount = reward.costAmount;
      }

      if (user.walletBalance < amount) {
        throw new Error('Saldo tidak mencukupi untuk penukaran ini.');
      }

      const newBalance = user.walletBalance - amount;
      const status = redemptionType === 'cashout' ? 'diproses' : 'berhasil';

      const redemption = await tx.orm.public.Redemption.create({
        userId: user.id,
        rewardId,
        redemptionType,
        title,
        amount,
        destinationInfo: destinationInfo || null,
        status,
      });

      await tx.orm.public.User.where((u) => u.id.eq(user.id)).update({
        walletBalance: newBalance,
      });

      await tx.orm.public.WalletTransaction.create({
        userId: user.id,
        type: 'debit',
        source: 'tukar_reward',
        amount,
        balanceAfter: newBalance,
        referenceId: String(redemption.id),
        description: destinationInfo ? `${title} (${destinationInfo})` : title,
      });

      redemptionTitle = title;
      redemptionAmount = amount;
    });

    revalidatePath('/reward');
    revalidatePath('/riwayat');
    revalidatePath('/dashboard');

    return {
      success: `Penukaran "${redemptionTitle}" senilai ${formatRupiah(redemptionAmount)} berhasil diproses.`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Gagal memproses penukaran reward.',
    };
  }
}

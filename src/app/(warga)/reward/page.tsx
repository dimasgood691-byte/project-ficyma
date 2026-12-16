import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { formatDateTimeID, formatRupiah } from '@/lib/format';
import { getCurrentUser } from '@/lib/session';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { RewardRedemptionPanel } from '@/components/warga/RewardRedemptionPanel';

export default async function RewardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role === 'petugas') {
    redirect('/petugas');
  }

  const [rewards, redemptions] = await Promise.all([
    db.orm.public.Reward.where((r) => r.isActive.eq(true))
      .orderBy((r) => r.costAmount.asc())
      .select('id', 'title', 'description', 'category', 'costAmount')
      .all(),
    db.orm.public.Redemption.where((r) => r.userId.eq(user.id))
      .orderBy((r) => r.createdAt.desc())
      .limit(10)
      .all(),
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
        <p className="font-display text-xs font-semibold uppercase tracking-wide text-[#4A7C59]">
          Saldo Tersedia untuk Ditukar
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#1A221E] tabular-nums">
          {formatRupiah(user.walletBalance)}
        </h1>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#F5F7F6] p-1.5">
          <Link
            href="/riwayat"
            className="flex min-h-[44px] items-center justify-center rounded-xl font-display text-sm font-semibold text-[#5A6860] hover:text-[#1A221E]"
          >
            Riwayat Saldo
          </Link>
          <Link
            href="/reward"
            className="flex min-h-[44px] items-center justify-center rounded-xl bg-white font-display text-sm font-semibold text-[#1B5E20] shadow-xs"
          >
            Tukar Reward
          </Link>
        </div>
      </section>

      <RewardRedemptionPanel walletBalance={user.walletBalance} rewards={rewards} />

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#1A221E]">
          Riwayat Penukaran Terbaru
        </h2>
        {redemptions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9E2DC] bg-white p-6 text-center text-sm text-[#5A6860]">
            Belum ada penukaran reward atau penarikan saldo.
          </div>
        ) : (
          <div className="divide-y divide-[#D9E2DC] overflow-hidden rounded-2xl border border-[#D9E2DC] bg-white">
            {redemptions.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-sm font-semibold text-[#1A221E]">
                      {item.title}
                    </p>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-xs text-[#5A6860]">
                    {formatDateTimeID(item.createdAt)}
                    {item.destinationInfo ? ` | ${item.destinationInfo}` : ''}
                  </p>
                </div>
                <p className="font-display text-sm font-bold text-[#93000A] tabular-nums">
                  -{formatRupiah(item.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

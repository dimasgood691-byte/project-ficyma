import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowDownLeft, ArrowUpRight, Gift } from 'lucide-react';
import { db } from '@/prisma/db';
import { formatDateTimeID, formatRupiah, formatSignedRupiah } from '@/lib/format';
import { getCurrentUser } from '@/lib/session';

export default async function RiwayatPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role === 'petugas') {
    redirect('/petugas');
  }

  const transactions = await db.orm.public.WalletTransaction.where((t) =>
    t.userId.eq(user.id),
  )
    .orderBy((t) => t.createdAt.desc())
    .limit(50)
    .all();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-wide text-[#4A7C59]">
              Saldo Digital Anda
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#1A221E] tabular-nums">
              {formatRupiah(user.walletBalance)}
            </h1>
          </div>
          <Link
            href="/reward"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#2E7D32] px-5 font-display text-sm font-semibold text-white transition-colors hover:bg-[#246628]"
          >
            <Gift className="h-4 w-4" aria-hidden="true" />
            <span>Tukar Reward / Tarik Saldo</span>
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#F5F7F6] p-1.5">
          <Link
            href="/riwayat"
            className="flex min-h-[44px] items-center justify-center rounded-xl bg-white font-display text-sm font-semibold text-[#1B5E20] shadow-xs"
          >
            Riwayat Saldo
          </Link>
          <Link
            href="/reward"
            className="flex min-h-[44px] items-center justify-center rounded-xl font-display text-sm font-semibold text-[#5A6860] hover:text-[#1A221E]"
          >
            Tukar Reward
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#1A221E]">
          Mutasi Saldo Terbaru
        </h2>

        {transactions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9E2DC] bg-white p-6 text-center">
            <p className="font-display text-base font-semibold text-[#1A221E]">
              Belum ada mutasi transaksi
            </p>
            <p className="mt-1 text-sm text-[#5A6860]">
              Setoran sampah yang telah ditimbang petugas akan tercatat otomatis di sini.
            </p>
            <div className="mt-4">
              <Link
                href="/lapor"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2E7D32] px-5 font-display text-sm font-semibold text-white hover:bg-[#246628]"
              >
                Laporkan Sampah
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#D9E2DC] overflow-hidden rounded-2xl border border-[#D9E2DC] bg-white">
            {transactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <div
                  key={tx.id}
                  className="flex items-start justify-between gap-3 px-4 py-4 sm:px-5"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isCredit
                          ? 'bg-[#E8F5E9] text-[#2E7D32]'
                          : 'bg-[#FFDAD6] text-[#93000A]'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <p className="font-display text-sm font-semibold text-[#1A221E]">
                        {tx.description}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5A6860]">
                        {formatDateTimeID(tx.createdAt)}
                        {tx.referenceId ? ` | Ref #${tx.referenceId}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      className={`font-display text-sm font-bold tabular-nums ${
                        isCredit ? 'text-[#2E7D32]' : 'text-[#93000A]'
                      }`}
                    >
                      {formatSignedRupiah(tx.amount, isCredit ? 'credit' : 'debit')}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5A6860] tabular-nums">
                      Saldo: {formatRupiah(tx.balanceAfter)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

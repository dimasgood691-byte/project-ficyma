'use client';

import { useActionState, useState } from 'react';
import { redeemRewardAction, type RewardActionState } from '@/app/actions/reward.actions';
import { formatRupiah } from '@/lib/format';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { SubmitButton } from '@/components/ui/SubmitButton';

interface RewardItem {
  id: number;
  title: string;
  description: string | null;
  category: string;
  costAmount: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  cashout: 'Tarik Saldo',
  layanan: 'Layanan',
  hadiah: 'Hadiah',
};

const INITIAL_STATE: RewardActionState = {};

function CatalogRewardCard({
  reward,
  walletBalance,
}: {
  reward: RewardItem;
  walletBalance: number;
}) {
  const [state, formAction] = useActionState(redeemRewardAction, INITIAL_STATE);
  const affordable = walletBalance >= reward.costAmount;

  return (
    <form
      action={formAction}
      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D9E2DC] bg-white p-5"
    >
      <input type="hidden" name="mode" value="catalog" />
      <input type="hidden" name="rewardId" value={reward.id} />

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex rounded-full bg-[#EAF3EC] px-2.5 py-0.5 font-display text-xs font-semibold text-[#1E5031]">
            {CATEGORY_LABELS[reward.category] ?? reward.category}
          </span>
          <span className="font-display text-base font-bold text-[#2E7D32] tabular-nums">
            {formatRupiah(reward.costAmount)}
          </span>
        </div>
        <h3 className="font-display text-base font-bold text-[#1A221E]">{reward.title}</h3>
        {reward.description ? (
          <p className="text-sm text-[#5A6860]">{reward.description}</p>
        ) : null}
      </div>

      <div className="space-y-3">
        {state.error ? <AlertBanner variant="error" message={state.error} /> : null}
        {state.success ? <AlertBanner variant="success" message={state.success} /> : null}

        <div className="space-y-1">
          <label
            htmlFor={`dest-${reward.id}`}
            className="block font-display text-xs font-semibold text-[#1A221E]"
          >
            {reward.category === 'cashout'
              ? 'Nomor E-Wallet / Rekening Tujuan'
              : 'Catatan / Nomor Tujuan (Opsional)'}
          </label>
          <input
            id={`dest-${reward.id}`}
            name="destinationInfo"
            type="text"
            required={reward.category === 'cashout'}
            placeholder={
              reward.category === 'cashout'
                ? 'Contoh: DANA 081234567890'
                : 'Contoh: Nomor HP pengisian pulsa'
            }
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3 py-2 text-sm text-[#1A221E]"
          />
        </div>

        <SubmitButton
          label={affordable ? 'Tukarkan Sekarang' : 'Saldo Belum Cukup'}
          pendingLabel="Memproses penukaran..."
          disabled={!affordable}
        />
      </div>
    </form>
  );
}

export function RewardRedemptionPanel({
  walletBalance,
  rewards,
}: {
  walletBalance: number;
  rewards: RewardItem[];
}) {
  const [cashoutState, cashoutAction] = useActionState(redeemRewardAction, INITIAL_STATE);
  const [cashoutAmount, setCashoutAmount] = useState('10000');

  const parsedAmount = Number(cashoutAmount.replace(/\D/g, ''));
  const canCashout = parsedAmount >= 10000 && walletBalance >= parsedAmount;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-[#1A221E]">
            Tarik Saldo Langsung (Cashout)
          </h2>
          <p className="text-sm text-[#5A6860]">
            Tarik saldo ke DANA, GoPay, OVO, atau rekening bank (minimal Rp10.000).
          </p>
        </div>

        <form action={cashoutAction} className="mt-4 space-y-4">
          <input type="hidden" name="mode" value="cashout" />
          {cashoutState.error ? <AlertBanner variant="error" message={cashoutState.error} /> : null}
          {cashoutState.success ? (
            <AlertBanner variant="success" message={cashoutState.success} />
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="cashout-amount"
                className="block font-display text-sm font-semibold text-[#1A221E]"
              >
                Nominal Penarikan (Rp)
              </label>
              <input
                id="cashout-amount"
                name="amount"
                type="number"
                min={10000}
                step={1000}
                required
                value={cashoutAmount}
                onChange={(e) => setCashoutAmount(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cashout-destination"
                className="block font-display text-sm font-semibold text-[#1A221E]"
              >
                Tujuan Transfer / E-Wallet
              </label>
              <input
                id="cashout-destination"
                name="destinationInfo"
                type="text"
                required
                placeholder="Contoh: GoPay 081234567890 a.n. Siti"
                className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
              />
            </div>
          </div>

          <SubmitButton
            label={canCashout ? 'Ajukan Tarik Saldo' : 'Saldo Belum Mencukupi'}
            pendingLabel="Memproses penarikan..."
            disabled={!canCashout}
          />
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#1A221E]">
          Katalog Hadiah & Layanan
        </h2>
        {rewards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9E2DC] bg-white p-6 text-center text-sm text-[#5A6860]">
            Katalog reward belum tersedia saat ini.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {rewards.map((reward) => (
              <CatalogRewardCard
                key={reward.id}
                reward={reward}
                walletBalance={walletBalance}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

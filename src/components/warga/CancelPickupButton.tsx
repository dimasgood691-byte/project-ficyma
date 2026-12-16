'use client';

import { useState, useTransition } from 'react';
import { cancelPickupRequestAction } from '@/app/actions/pickup.actions';

export function CancelPickupButton({ pickupId }: { pickupId: number }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleCancel() {
    setError(null);
    startTransition(async () => {
      const result = await cancelPickupRequestAction(pickupId);
      if (result.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={isPending}
        onClick={handleCancel}
        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#F5B8B2] bg-[#FFDAD6] px-3.5 py-2 font-display text-xs font-semibold text-[#93000A] transition-colors hover:bg-[#F9C6C0] disabled:opacity-60"
      >
        {isPending ? 'Membatalkan...' : 'Batalkan'}
      </button>
      {error ? <p className="text-xs text-[#93000A]">{error}</p> : null}
    </div>
  );
}

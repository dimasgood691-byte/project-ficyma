'use client';

import { useActionState, useMemo, useState } from 'react';
import { completePickupRequestAction, type PickupActionState } from '@/app/actions/pickup.actions';
import { WASTE_TYPE_OPTIONS } from '@/lib/constants';
import { formatRupiah } from '@/lib/format';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { SubmitButton } from '@/components/ui/SubmitButton';

interface WastePriceItem {
  wasteType: string;
  label: string;
  pricePerKg: number;
}

const INITIAL_STATE: PickupActionState = {};

export function WeighingForm({
  pickupId,
  initialWasteType,
  initialCustomNote,
  initialEstimatedWeight,
  wastePrices,
}: {
  pickupId: number;
  initialWasteType: string;
  initialCustomNote: string | null;
  initialEstimatedWeight: string;
  wastePrices: WastePriceItem[];
}) {
  const [state, formAction] = useActionState(completePickupRequestAction, INITIAL_STATE);
  const [wasteType, setWasteType] = useState(initialWasteType);
  const [customNote, setCustomNote] = useState(initialCustomNote ?? '');
  const [actualWeight, setActualWeight] = useState(initialEstimatedWeight);

  const priceMap = useMemo(() => {
    const map = new Map<string, WastePriceItem>();
    for (const item of wastePrices) {
      map.set(item.wasteType, item);
    }
    return map;
  }, [wastePrices]);

  const appliedPrice = priceMap.get(wasteType)?.pricePerKg ?? 0;
  const parsedWeight = Number(actualWeight.replace(',', '.'));
  const isValidWeight = Number.isFinite(parsedWeight) && parsedWeight > 0;
  const calculatedTotal = isValidWeight ? Math.round(parsedWeight * appliedPrice) : 0;

  return (
    <form action={formAction} className="space-y-5 rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
      <input type="hidden" name="pickupId" value={pickupId} />

      {state.error ? <AlertBanner variant="error" message={state.error} /> : null}

      <div className="space-y-2">
        <label htmlFor="wasteType" className="block font-display text-sm font-semibold text-[#1A221E]">
          Konfirmasi Jenis Sampah
        </label>
        <select
          id="wasteType"
          name="wasteType"
          value={wasteType}
          onChange={(e) => setWasteType(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
        >
          {WASTE_TYPE_OPTIONS.map((option) => {
            const rate = priceMap.get(option.value);
            return (
              <option key={option.value} value={option.value}>
                {rate?.label || option.label} ({rate ? formatRupiah(rate.pricePerKg) : 'Rp0'}/kg)
              </option>
            );
          })}
        </select>
      </div>

      {wasteType === 'lainnya' ? (
        <div className="space-y-1.5">
          <label
            htmlFor="customWasteNote"
            className="block font-display text-sm font-semibold text-[#1A221E]"
          >
            Catatan Jenis Sampah Lainnya
          </label>
          <input
            id="customWasteNote"
            name="customWasteNote"
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Contoh: Kardus dan kertas bekas"
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
          />
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="actualWeight"
          className="block font-display text-sm font-semibold text-[#1A221E]"
        >
          Berat Aktual Hasil Timbangan (kg)
        </label>
        <input
          id="actualWeight"
          name="actualWeight"
          type="number"
          step="0.01"
          min="0.01"
          max="5000"
          required
          value={actualWeight}
          onChange={(e) => setActualWeight(e.target.value)}
          className="min-h-[52px] w-full rounded-xl border border-[#D9E2DC] bg-white px-4 py-3 font-display text-xl font-bold text-[#1A221E] tabular-nums"
        />
      </div>

      <div className="rounded-2xl border border-[#C8E6C9] bg-[#E8F5E9] p-4">
        <p className="font-display text-xs font-semibold uppercase tracking-wide text-[#1B5E20]">
          Kalkulasi Otomatis Nilai Ekonomi
        </p>
        <div className="mt-2 flex items-baseline justify-between gap-3">
          <p className="text-sm text-[#1E5031] tabular-nums">
            {isValidWeight ? parsedWeight.toFixed(2) : '0.00'} kg x {formatRupiah(appliedPrice)}/kg
          </p>
          <p className="font-display text-2xl font-bold text-[#1B5E20] tabular-nums">
            {formatRupiah(calculatedTotal)}
          </p>
        </div>
      </div>

      <SubmitButton
        label="Selesai & Tambah Saldo Warga"
        pendingLabel="Menyimpan & memproses saldo..."
        disabled={!isValidWeight || calculatedTotal <= 0}
      />
    </form>
  );
}

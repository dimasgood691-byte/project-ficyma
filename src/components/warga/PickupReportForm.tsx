"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import {
  createPickupRequestAction,
  type PickupActionState,
} from "@/app/actions/pickup.actions";
import { PICKUP_TIME_SLOTS, WASTE_TYPE_OPTIONS } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { SubmitButton } from "@/components/ui/SubmitButton";

interface AddressItem {
  id: number;
  label: string;
  fullAddress: string;
  notes: string | null;
  isDefault: boolean;
}

interface WastePriceItem {
  wasteType: string;
  label: string;
  pricePerKg: number;
}

const INITIAL_STATE: PickupActionState = {};

export function PickupReportForm({
  addresses,
  wastePrices,
  minDate,
}: {
  addresses: AddressItem[];
  wastePrices: WastePriceItem[];
  minDate: string;
}) {
  const [state, formAction] = useActionState(
    createPickupRequestAction,
    INITIAL_STATE,
  );
  const [wasteType, setWasteType] = useState<string>("non_organik");
  const [estimatedWeight, setEstimatedWeight] = useState<string>("2");

  const defaultAddressId = useMemo(() => {
    const found = addresses.find((a) => a.isDefault) ?? addresses[0];
    return found ? String(found.id) : "";
  }, [addresses]);

  const priceMap = useMemo(() => {
    const map = new Map<string, WastePriceItem>();
    for (const item of wastePrices) {
      map.set(item.wasteType, item);
    }
    return map;
  }, [wastePrices]);

  const activeRate = priceMap.get(wasteType)?.pricePerKg ?? 0;
  const parsedWeight = Number(estimatedWeight.replace(",", "."));
  const estimatedValue =
    Number.isFinite(parsedWeight) && parsedWeight > 0
      ? Math.round(parsedWeight * activeRate)
      : 0;

  if (addresses.length === 0) {
    return (
      <div className="rounded-2xl border border-[#D9E2DC] bg-white p-6 text-center">
        <p className="font-display text-base font-semibold text-[#1A221E]">
          Belum ada alamat penjemputan tersimpan
        </p>
        <p className="mt-1 text-sm text-[#5A6860]">
          Tambahkan minimal satu alamat penjemputan di menu Profil sebelum
          mengajukan laporan.
        </p>
        <div className="mt-4">
          <Link
            href="/profil"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2E7D32] px-5 font-display text-sm font-semibold text-white hover:bg-[#246628]"
          >
            Tambah Alamat di Profil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6"
    >
      {state.error ? (
        <AlertBanner variant="error" message={state.error} />
      ) : null}

      <fieldset className="space-y-2.5">
        <legend className="font-display text-sm font-semibold text-[#1A221E]">
          1. Pilih Jenis Sampah
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {WASTE_TYPE_OPTIONS.map((option) => {
            const rate = priceMap.get(option.value);
            const selected = wasteType === option.value;
            return (
              <label
                key={option.value}
                className={`flex min-h-[64px] flex-col justify-between rounded-2xl border p-3.5 transition-colors ${
                  selected
                    ? "border-[#2E7D32] bg-[#E8F5E9] text-[#1B5E20]"
                    : "border-[#D9E2DC] bg-white text-[#1A221E] hover:bg-[#F5F7F6]"
                }`}
              >
                <input
                  type="radio"
                  name="wasteType"
                  value={option.value}
                  checked={selected}
                  onChange={() => setWasteType(option.value)}
                  className="sr-only"
                />
                <span className="font-display text-sm font-semibold">
                  {rate?.label || option.label}
                </span>
                <span className="mt-1 font-display text-xs font-bold tabular-nums text-[#2E7D32]">
                  {rate
                    ? `${formatRupiah(rate.pricePerKg)} / kg`
                    : "Tarif standar"}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {wasteType === "lainnya" ? (
        <div className="space-y-1.5 rounded-2xl border border-[#D9E2DC] bg-[#EDF6EF] p-4">
          <label
            htmlFor="customWasteNote"
            className="block font-display text-sm font-semibold text-[#1A221E]"
          >
            Keterangan Sampah Lainnya
          </label>
          <input
            id="customWasteNote"
            name="customWasteNote"
            type="text"
            required
            placeholder="Contoh: Kardus bekas, minyak jelantah, atau elektronik kecil"
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
          />
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="estimatedWeight"
          className="block font-display text-sm font-semibold text-[#1A221E]"
        >
          2. Perkiraan Berat Sampah (kg)
        </label>
        <input
          id="estimatedWeight"
          name="estimatedWeight"
          type="number"
          step="0.1"
          min="0.1"
          max="1000"
          required
          value={estimatedWeight}
          onChange={(e) => setEstimatedWeight(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] tabular-nums"
        />
        <p className="text-xs text-[#5A6860]">
          Perkiraan nilai sementara:{" "}
          <strong className="font-display text-[#2E7D32] tabular-nums">
            {formatRupiah(estimatedValue)}
          </strong>{" "}
          (nilai final dihitung dari berat aktual saat penimbangan).
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="addressId"
            className="block font-display text-sm font-semibold text-[#1A221E]"
          >
            3. Alamat Penjemputan
          </label>
          <Link
            href="/profil"
            className="font-display text-xs font-semibold text-[#2E7D32] hover:underline"
          >
            Kelola alamat
          </Link>
        </div>
        <select
          id="addressId"
          name="addressId"
          defaultValue={defaultAddressId}
          required
          className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
        >
          {addresses.map((addr) => (
            <option key={addr.id} value={addr.id}>
              [{addr.label}] {addr.fullAddress}
              {addr.isDefault ? " (Utama)" : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="pickupDate"
            className="block font-display text-sm font-semibold text-[#1A221E]"
          >
            4. Tanggal Penjemputan
          </label>
          <input
            id="pickupDate"
            name="pickupDate"
            type="date"
            min={minDate}
            defaultValue={minDate}
            required
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="timeSlot"
            className="block font-display text-sm font-semibold text-[#1A221E]"
          >
            5. Slot Waktu
          </label>
          <select
            id="timeSlot"
            name="timeSlot"
            defaultValue={PICKUP_TIME_SLOTS[0]}
            required
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
          >
            {PICKUP_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot} WIB
              </option>
            ))}
          </select>
        </div>
      </div>

      <SubmitButton
        label="Kirim Laporan Penjemputan"
        pendingLabel="Mengirim laporan..."
      />
    </form>
  );
}

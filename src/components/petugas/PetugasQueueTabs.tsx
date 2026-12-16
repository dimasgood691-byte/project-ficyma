'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CalendarClock, MapPin, Phone, Scale } from 'lucide-react';
import { getWasteTypeLabel } from '@/lib/constants';
import { formatDateID, formatRupiah, formatWeight } from '@/lib/format';
import { StatusBadge } from '@/components/ui/StatusBadge';

export interface PetugasQueueItem {
  id: number;
  wasteType: string;
  customWasteNote: string | null;
  addressSnapshot: string | null;
  estimatedWeight: string;
  actualWeight: string | null;
  totalValue: number | null;
  pickupDateIso: string;
  timeSlot: string;
  status: string;
  citizenName: string;
  citizenPhone: string;
  fallbackAddress: string | null;
}

export function PetugasQueueTabs({ items }: { items: PetugasQueueItem[] }) {
  const [tab, setTab] = useState<'menunggu' | 'selesai'>('menunggu');

  const waitingItems = items.filter((item) => item.status === 'menunggu_petugas');
  const completedItems = items.filter((item) => item.status === 'selesai');
  const activeList = tab === 'menunggu' ? waitingItems : completedItems;

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Filter antrean penjemputan"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-[#D9E2DC] bg-white p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'menunggu'}
          onClick={() => setTab('menunggu')}
          className={`min-h-[44px] rounded-xl px-3 font-display text-sm font-semibold transition-colors ${
            tab === 'menunggu'
              ? 'bg-[#2E7D32] text-white'
              : 'text-[#5A6860] hover:bg-[#EDF6EF] hover:text-[#1A221E]'
          }`}
        >
          Menunggu ({waitingItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'selesai'}
          onClick={() => setTab('selesai')}
          className={`min-h-[44px] rounded-xl px-3 font-display text-sm font-semibold transition-colors ${
            tab === 'selesai'
              ? 'bg-[#2E7D32] text-white'
              : 'text-[#5A6860] hover:bg-[#EDF6EF] hover:text-[#1A221E]'
          }`}
        >
          Selesai ({completedItems.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9E2DC] bg-white p-6 text-center">
          <p className="font-display text-base font-semibold text-[#1A221E]">
            {tab === 'menunggu'
              ? 'Tidak ada permintaan menunggu saat ini'
              : 'Belum ada penjemputan yang diselesaikan'}
          </p>
          <p className="mt-1 text-sm text-[#5A6860]">
            {tab === 'menunggu'
              ? 'Permintaan baru dari warga akan langsung muncul di daftar ini.'
              : 'Laporan yang telah ditimbang dan diselesaikan akan tercatat di sini.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map((item) => {
            const addressText = item.addressSnapshot || item.fallbackAddress || 'Alamat tidak tersedia';
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#D9E2DC] bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-[#5A6860]">
                        #{item.id}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-bold text-[#1A221E]">
                      {item.citizenName}
                    </h2>
                    <p className="text-sm font-medium text-[#2E7D32]">
                      {getWasteTypeLabel(item.wasteType, item.customWasteNote)}
                    </p>
                  </div>

                  {item.status === 'selesai' && item.totalValue !== null ? (
                    <div className="text-right">
                      <p className="text-xs text-[#5A6860]">Total Saldo Masuk</p>
                      <p className="font-display text-base font-bold text-[#2E7D32] tabular-nums">
                        {formatRupiah(item.totalValue)}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-[#5A6860]">
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#4A7C59]" aria-hidden="true" />
                    <span>{item.citizenPhone}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4A7C59]" aria-hidden="true" />
                    <span>{addressText}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarClock
                      className="h-3.5 w-3.5 shrink-0 text-[#4A7C59]"
                      aria-hidden="true"
                    />
                    <span>
                      {formatDateID(item.pickupDateIso)} ({item.timeSlot})
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Scale className="h-3.5 w-3.5 shrink-0 text-[#4A7C59]" aria-hidden="true" />
                    <span className="tabular-nums">
                      Estimasi: {formatWeight(item.estimatedWeight)}
                      {item.actualWeight ? ` | Aktual: ${formatWeight(item.actualWeight)}` : ''}
                    </span>
                  </p>
                </div>

                <div className="mt-4 border-t border-[#D9E2DC] pt-3">
                  <Link
                    href={`/petugas/${item.id}`}
                    className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-5 font-display text-sm font-semibold transition-colors ${
                      item.status === 'menunggu_petugas'
                        ? 'bg-[#2E7D32] text-white hover:bg-[#246628]'
                        : 'border border-[#D9E2DC] bg-[#EDF6EF] text-[#1E5031] hover:bg-[#DCECE0]'
                    }`}
                  >
                    {item.status === 'menunggu_petugas'
                      ? 'Buka & Timbang Sampah'
                      : 'Lihat Rincian Penimbangan'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

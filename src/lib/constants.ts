export const WASTE_TYPE_OPTIONS = [
  { value: 'organik', label: 'Sampah Organik' },
  { value: 'non_organik', label: 'Sampah Non Organik' },
  { value: 'lainnya', label: 'Sampah Lainnya' },
] as const;

export type WasteTypeValue = (typeof WASTE_TYPE_OPTIONS)[number]['value'];

export const PICKUP_TIME_SLOTS = [
  '08:00 - 10:00',
  '10:00 - 12:00',
  '13:00 - 15:00',
  '15:00 - 17:00',
] as const;

export const PICKUP_STATUS_LABELS: Record<string, string> = {
  menunggu_petugas: 'Menunggu Petugas',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export function getWasteTypeLabel(wasteType: string, customWasteNote?: string | null): string {
  const found = WASTE_TYPE_OPTIONS.find((item) => item.value === wasteType);
  if (wasteType === 'lainnya' && customWasteNote) {
    return `Lainnya (${customWasteNote})`;
  }
  return found ? found.label : wasteType;
}

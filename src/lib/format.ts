const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatRupiah(amount: number): string {
  return rupiahFormatter.format(Math.round(amount));
}

export function formatSignedRupiah(amount: number, type: 'credit' | 'debit'): string {
  const prefix = type === 'credit' ? '+' : '-';
  return `${prefix}${formatRupiah(Math.abs(amount))}`;
}

export function formatWeight(weight: string | number | null | undefined): string {
  if (weight === null || weight === undefined || weight === '') {
    return '0 kg';
  }
  const numeric = typeof weight === 'number' ? weight : Number(weight);
  if (!Number.isFinite(numeric)) {
    return '0 kg';
  }
  return `${Number(numeric.toFixed(2))} kg`;
}

export function formatDateID(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return dateFormatter.format(date);
}

export function formatDateTimeID(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return dateTimeFormatter.format(date);
}

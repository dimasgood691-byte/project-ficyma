const STATUS_MAP: Record<string, { label: string; className: string }> = {
  menunggu_petugas: {
    label: 'Menunggu Petugas',
    className: 'bg-[#FEF3C7] text-[#78350F] border-[#FDE68A]',
  },
  selesai: {
    label: 'Selesai',
    className: 'bg-[#E8F5E9] text-[#1B5E20] border-[#C8E6C9]',
  },
  dibatalkan: {
    label: 'Dibatalkan',
    className: 'bg-[#FFDAD6] text-[#93000A] border-[#F5B8B2]',
  },
  diproses: {
    label: 'Diproses',
    className: 'bg-[#EAF3EC] text-[#1E5031] border-[#CBE0D0]',
  },
  berhasil: {
    label: 'Berhasil',
    className: 'bg-[#E8F5E9] text-[#1B5E20] border-[#C8E6C9]',
  },
  aktif: {
    label: 'Aktif',
    className: 'bg-[#E8F5E9] text-[#1B5E20] border-[#C8E6C9]',
  },
  nonaktif: {
    label: 'Nonaktif',
    className: 'bg-[#FFDAD6] text-[#93000A] border-[#F5B8B2]',
  },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS_MAP[status] ?? {
    label: status,
    className: 'bg-[#E7F0E9] text-[#1A221E] border-[#D9E2DC]',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-display text-xs font-semibold ${entry.className}`}
    >
      {entry.label}
    </span>
  );
}

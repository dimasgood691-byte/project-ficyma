import { Suspense } from 'react';
import { WargaShell } from '@/components/warga/WargaShell';

export default function WargaLayout({ children }: { children: React.ReactNode }) {
  return (
    <WargaShell>
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-36 animate-pulse rounded-3xl border border-[#D9E2DC] bg-white" />
            <div className="h-48 animate-pulse rounded-2xl border border-[#D9E2DC] bg-white" />
          </div>
        }
      >
        {children}
      </Suspense>
    </WargaShell>
  );
}

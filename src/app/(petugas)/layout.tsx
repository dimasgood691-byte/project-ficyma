import { Suspense } from 'react';
import { PetugasShell } from '@/components/petugas/PetugasShell';

export default function PetugasLayout({ children }: { children: React.ReactNode }) {
  return (
    <PetugasShell>
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-3xl border border-[#D9E2DC] bg-white" />
            <div className="h-48 animate-pulse rounded-2xl border border-[#D9E2DC] bg-white" />
          </div>
        }
      >
        {children}
      </Suspense>
    </PetugasShell>
  );
}

'use client';

import { Loader2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';

interface SubmitButtonProps {
  label: string;
  pendingLabel?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
  disabled?: boolean;
}

export function SubmitButton({
  label,
  pendingLabel = 'Memproses...',
  variant = 'primary',
  fullWidth = true,
  disabled = false,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const isDisabled = pending || disabled;

  const variantClasses =
    variant === 'primary'
      ? 'rounded-full bg-[#2E7D32] text-white hover:bg-[#246628] active:bg-[#1B5E20] disabled:bg-[#A5C4A7]'
      : variant === 'danger'
        ? 'rounded-xl border border-[#F5B8B2] bg-[#FFDAD6] text-[#93000A] hover:bg-[#F9C6C0] disabled:opacity-60'
        : 'rounded-xl border border-[#D9E2DC] bg-white text-[#1A221E] hover:bg-[#EDF6EF] disabled:opacity-60';

  return (
    <button
      type="submit"
      disabled={isDisabled}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 font-display text-sm font-semibold transition-colors ${
        fullWidth ? 'w-full' : ''
      } ${variantClasses}`}
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}

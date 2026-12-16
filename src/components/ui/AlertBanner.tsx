import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface AlertBannerProps {
  variant: 'error' | 'success';
  message: string;
}

export function AlertBanner({ variant, message }: AlertBannerProps) {
  if (!message) return null;

  const isError = variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
        isError
          ? 'border-[#F5B8B2] bg-[#FFDAD6] text-[#93000A]'
          : 'border-[#C8E6C9] bg-[#E8F5E9] text-[#1B5E20]'
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <p className="leading-snug font-medium">{message}</p>
    </div>
  );
}

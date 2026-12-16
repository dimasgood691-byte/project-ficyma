import Link from 'next/link';

interface BrandLogoProps {
  href?: string;
  subtitle?: string;
}

export function BrandLogo({ href = '/', subtitle }: BrandLogoProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2E7D32] text-white"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20V10" strokeLinecap="round" />
          <path
            d="M12 13C12 8.5 15.5 5 20 5c0 4.5-3.5 8-8 8Z"
            strokeLinejoin="round"
          />
          <path
            d="M12 15c0-3.5-2.8-6.2-6.5-6.2C5.5 12.3 8.3 15 12 15Z"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-[#1A221E]">
          FICYMA
        </span>
        {subtitle ? (
          <span className="mt-0.5 text-[11px] font-medium text-[#5A6860]">{subtitle}</span>
        ) : null}
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="inline-flex items-center rounded-xl focus-visible:outline-2">
      {content}
    </Link>
  );
}

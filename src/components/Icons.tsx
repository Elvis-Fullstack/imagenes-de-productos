import type { ProductId } from '@/data/products';

interface IconProps {
  className?: string;
}

export function ProductIcon({
  productId,
  className = 'h-4 w-4',
}: {
  productId: ProductId;
  className?: string;
}) {
  switch (productId) {
    case 'smartphone':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
          <path d="M10.5 5.5h3" />
          <circle cx="12" cy="18.25" r="0.6" fill="currentColor" />
        </svg>
      );
    case 'smartwatch':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="6.5" y="6" width="11" height="12" rx="3" />
          <path d="M9 6V3.5A1 1 0 0 1 10 2.5h4a1 1 0 0 1 1 1V6" />
          <path d="M9 18v2.5a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V18" />
          <path d="M17.5 10.5h1.25v3H17.5" />
          <path d="M12 9.5v2.75l1.75 1.25" />
        </svg>
      );
    case 'tablet':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
          <path d="M12 5.5v13" strokeOpacity="0.45" />
          <path d="M9.5 16.75h5" />
        </svg>
      );
    case 'wireless-earbuds':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="4.5" y="4.5" width="15" height="15" rx="4.5" />
          <path d="M4.5 11.5h15" />
          <circle cx="12" cy="14.25" r="0.7" fill="currentColor" />
          <path d="M9 8.25a1.5 1.5 0 0 1 1.5 1.5v1.75" />
          <path d="M15 8.25a1.5 1.5 0 0 0-1.5 1.5v1.75" />
        </svg>
      );
  }
}

export function CloseIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6.75 6.75 17.25 17.25" />
      <path d="M17.25 6.75 6.75 17.25" />
    </svg>
  );
}

export function ArrowReturnIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

export function SpecsIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
      <circle cx="9" cy="7" r="1.75" fill="currentColor" />
      <circle cx="15" cy="12" r="1.75" fill="currentColor" />
      <circle cx="11" cy="17" r="1.75" fill="currentColor" />
    </svg>
  );
}

export function ZoomInIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
      <path d="M11 8.5v5" />
      <path d="M8.5 11h5" />
    </svg>
  );
}

export function ZoomOutIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
      <path d="M8.5 11h5" />
    </svg>
  );
}

export function TargetDebugIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.25" />
      <path d="M12 2.5v3" />
      <path d="M12 18.5v3" />
      <path d="M2.5 12h3" />
      <path d="M18.5 12h3" />
    </svg>
  );
}

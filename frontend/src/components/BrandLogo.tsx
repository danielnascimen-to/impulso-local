interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function BrandLogo({ size = 34, showWordmark = true }: BrandLogoProps) {
  return (
    <span className="brand-lockup">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        className="brand-mark"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="11" fill="#F4F8F6" />
        <path
          d="M20 6C15.1 6 11.1 9.1 9.8 13.4C11.9 13.4 13.7 14.5 14.9 16.5L20 25.1L25.1 16.5C25.8 15.3 26.1 14.2 26.1 13.1C26.1 9.7 23.4 7 20 7C16.8 7 14.3 9.4 14 12.5C12.7 11.7 11.2 11.3 9.6 11.5C9.2 12.8 9 14.2 9 15.6C9 21.8 17.4 31.8 18.9 33.4C19.5 34.1 20.5 34.1 21.1 33.4C22.6 31.8 31 21.8 31 15.6C31 10.2 26.1 6 20 6Z"
          fill="#12B76A"
        />
        <path
          d="M14.2 14.8C14.2 11.7 16.8 9.3 20 9.3C23.2 9.3 25.8 11.7 25.8 14.8C25.8 17.1 23.3 21.4 20 26.3C16.7 21.4 14.2 17.1 14.2 14.8Z"
          fill="#F4F8F6"
        />
        <path
          d="M9.1 13.4C11.6 12.8 13.6 14 14.9 16.4"
          stroke="#F4F8F6"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="20" cy="14.9" r="3.1" fill="#F59E0B" />
      </svg>
      {showWordmark && (
        <span className="brand-wordmark" aria-label="Vizin">
          Viz<span className="vizin-accent-i" aria-hidden="true">ı</span>n
        </span>
      )}
    </span>
  );
}

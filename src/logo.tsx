/** The mark in the top left corner: the wall, four strips of different lengths, as on the site's icon. */
export function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <clipPath id="disc">
        <circle cx="16" cy="16" r="16" />
      </clipPath>
      <g clipPath="url(#disc)">
        <rect x="6.6" width="3.9" height="23" rx="1" />
        <rect x="11.6" width="3.9" height="17" rx="1" />
        <rect x="16.6" width="3.9" height="26" rx="1" />
        <rect x="21.6" width="3.9" height="14" rx="1" />
      </g>
    </svg>
  );
}

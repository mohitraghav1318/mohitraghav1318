export function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="3">
      <path d={open ? 'M5 5 L23 23 M23 5 L5 23' : 'M3 6 H25 M3 14 H25 M3 22 H25'} />
    </svg>
  );
}
export function ToggleIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="3">
      <path d={open ? 'M3 13 H23' : 'M3 13 H23 M13 3 V23'} />
    </svg>
  );
}

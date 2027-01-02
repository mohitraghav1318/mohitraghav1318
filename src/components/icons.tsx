export function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="3">
      <path d={open ? 'M5 5 L23 23 M23 5 L5 23' : 'M3 6 H25 M3 14 H25 M3 22 H25'} />
    </svg>
  );
}

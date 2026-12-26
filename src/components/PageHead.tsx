import type { CSSProperties, ReactNode } from 'react';
import { Nav } from './Nav';

type Props = { title: string; children?: ReactNode; size?: number; phone?: number };

// The green header of every page except Home. Sizes are percentages of the page width.
export function PageHead({ title, children, size = 12.1, phone = 17 }: Props) {
  return (
    <header className="head">
      <Nav />
      <h1 className="wrap title" style={{ '--size': `${size}vw`, '--phone': `${phone}vw` } as CSSProperties}><span>{title}</span></h1>
      {children}
    </header>
  );
}

export function Intro({ children }: { children: ReactNode }) {
  return <div className="wrap split intro"><div className="gap" /><div>{children}</div></div>;
}

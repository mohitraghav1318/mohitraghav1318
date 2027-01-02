import type { CSSProperties } from 'react';
import { Nav } from './Nav';

// Grey blocks in the shape of what is coming. Shown while a page or its data loads.
export function Sk({ w = '100%', h = 20, mt = 0, on = 'light' }: { w?: string; h?: number | string; mt?: number; on?: 'light' | 'green' }) {
  return <span className={`sk ${on}`} style={{ width: w, height: h, marginTop: mt }} />;
}
function Head({ title, intro }: { title: string; intro?: boolean }) {
  const at = `/${title.toLowerCase()}`;
  return (
    <header className="head">
      <Nav at={at} />
      <p className="wrap title" style={{ '--phone': `${title === 'Experience' ? 14 : title === 'Skills' ? 23 : 17}vw` } as CSSProperties}><span>{title}</span></p>
      {intro && <div className="wrap split intro"><div className="gap" /><div><Sk w="92%" h={26} on="green" /><Sk w="60%" h={26} mt={14} on="green" /></div></div>}
    </header>
  );
}
const some = (n: number) => Array.from({ length: n }, (_, i) => i);
const Label = () => <p className="sr" role="status">Loading</p>;

export function HomeSkeleton() {
  return (
    <div className="page"><Label />
      <header className="home"><div className="top"><p className="who">Mohit Raghav</p><Nav at="/" /></div><div className="intro-text"><Sk w="55%" h="clamp(56px, 9vw, 120px)" /><Sk w="70%" h="clamp(56px, 9vw, 120px)" mt={16} /><Sk w="45%" h={60} mt={28} /><Sk h={300} mt={56} /></div></header>
    </div>
  );
}
export function ProjectsSkeleton() {
  return (
    <div className="page"><Label /><Head title="Projects" />
      <main><section className="wrap listing"><div className="split tools"><Sk w="60%" h={36} /><Sk w="80%" h={30} /></div>
        <div className="split grid">{some(4).map((i) => <div key={i}><Sk h="clamp(240px, 31vw, 540px)" /><Sk w="50%" h={34} mt={24} /><Sk w="90%" mt={16} /><Sk w="40%" mt={12} /></div>)}</div></section></main>
    </div>
  );
}
export function CaseSkeleton() {
  return (
    <div className="page"><Label />
      <header className="head"><Nav at="/projects/next" /></header>
      <main className="study"><div className="wrap opening"><div className="telling"><Sk w="70%" h="9vw" /><Sk h={26} /><Sk w="80%" h={26} /></div><Sk h="clamp(240px, 32vw, 520px)" /></div></main>
    </div>
  );
}
export function SkillsSkeleton() {
  return (
    <div className="page"><Label /><Head title="Skills" intro />
      <main><section className="wrap listing"><div className="split tools"><Sk w="60%" h={36} /><Sk w="80%" h={30} /></div>
        {some(4).map((i) => <div key={i} className="split group"><Sk w="55%" h={34} /><div><Sk w="95%" h={44} /><Sk w="70%" h={44} mt={12} /></div></div>)}</section></main>
    </div>
  );
}
export function ExperienceSkeleton() {
  return (
    <div className="page"><Label /><Head title="Experience" intro />
      <main><section className="wrap overlap"><Sk w="40%" h={56} />{some(4).map((i) => <Sk key={i} w={`${90 - i * 20}%`} h={56} mt={i ? 14 : 48} />)}</section>
        <section className="wrap roles">{some(2).map((i) => <div key={i} className="split"><Sk h="clamp(300px, 44vw, 700px)" /><div><Sk w="50%" h={56} /><Sk w="70%" h={24} mt={20} /><Sk w="95%" mt={26} /><Sk w="80%" mt={12} /></div></div>)}</section></main>
    </div>
  );
}
export function ContactSkeleton() {
  return (
    <div className="page"><Label /><Head title="Contact" intro />
      <main><section className="wrap composer"><Sk w="45%" h={56} /><div className="split" style={{ marginTop: 48 }}><div><Sk w="60%" h={40} /><Sk w="75%" h={40} mt={24} /><Sk w="55%" h={40} mt={24} /></div><Sk h={420} /></div></section></main>
    </div>
  );
}

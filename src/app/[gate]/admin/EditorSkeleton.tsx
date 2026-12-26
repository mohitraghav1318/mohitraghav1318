import { Sk } from '@/components/Skeleton';

export function EditorSkeleton() {
  const rows = Array.from({ length: 6 }, (_, i) => i);
  return (
    <div className="page full editor-page">
      <p className="sr" role="status">Loading</p>
      <header className="head"><div className="wrap split top-row"><Sk w="60%" h="6vw" on="green" /><Sk w="40%" h={28} on="green" /></div></header>
      <main><div className="wrap split work-area"><div>{rows.map((i) => <Sk key={i} w={`${70 - (i % 3) * 12}%`} h={34} mt={i ? 20 : 0} />)}</div><div className="hide-phone">{rows.map((i) => <Sk key={i} h={52} mt={i ? 40 : 0} />)}</div></div></main>
    </div>
  );
}

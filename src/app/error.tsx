'use client';
import { Intro, PageHead } from '@/components/PageHead';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page full">
      <PageHead title="Not loading" size={11} phone={14}><Intro><p>Something went wrong on this page. Trying again usually fixes it.</p><div className="actions"><button type="button" className="solid" onClick={reset}>Try again</button></div></Intro></PageHead>
    </div>
  );
}

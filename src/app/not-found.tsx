import type { Metadata } from 'next';
import { Intro, PageHead } from '@/components/PageHead';
import { Go } from '@/components/Go';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="page full">
      <PageHead title="Not here" phone={17}><Intro><p>This page does not exist, or it has moved.</p><div className="actions"><Go href="/" className="solid">Go to Home</Go><Go href="/projects">See my projects</Go></div></Intro></PageHead>
    </div>
  );
}

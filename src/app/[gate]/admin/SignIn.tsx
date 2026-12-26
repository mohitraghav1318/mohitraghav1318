'use client';
import Link from 'next/link';
import { useActionState, useState, useTransition } from 'react';
import { site } from '@/lib/site';
import { checkCode, signIn, signOut, startSetup, type SignInState } from './actions';

function Screen({ title, small, children }: { title: string; small?: boolean; children: React.ReactNode }) {
  return (
    <div className="page full login">
      <header className="wrap"><Link href="/" className="login-brand">{site.name}</Link></header>
      <h1 className={small ? 'wrap title small' : 'wrap title'}><span>{title}</span></h1>
      <div className="wrap split"><div className="gap" /><div className="login-form">{children}</div></div>
    </div>
  );
}

export function Message({ title, text, signOut: out }: { title: string; text: string; signOut?: boolean }) {
  return <Screen title={title} small><p className="say">{text}</p>{out && <form action={signOut}><button className="solid">Sign out</button></form>}</Screen>;
}
const Locked = () => (
  <Screen title="Locked"><p className="say">There were 5 failed tries, so sign-in is locked for 15 minutes.</p><Link href="/" className="solid">Go to the site</Link></Screen>
);
const Problem = ({ text }: { text?: string }) => (text ? <p role="alert" className="problem">{text}</p> : null);

export function SignIn({ step, gate }: { step: 'password' | 'setup' | 'code'; gate: string }) {
  if (step === 'password') return <Password gate={gate} />;
  return step === 'setup' ? <Setup gate={gate} /> : <Code gate={gate} factor={null} />;
}

function Password({ gate }: { gate: string }) {
  const [email, setEmail] = useState(''); // stays filled in after a failed try
  const [state, act, busy] = useActionState(signIn.bind(null, gate), {} as SignInState);
  if (state.locked) return <Locked />;
  return (
    <Screen title="Sign in">
      <form action={act}>
        <label className="lab">Email<input className="fld" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="lab">Password<input className="fld" name="password" type="password" autoComplete="current-password" required /></label>
        <Problem text={state.error} />
        <button className="solid" disabled={busy}>{busy ? 'Checking' : 'Continue'}</button>
      </form>
    </Screen>
  );
}

function Code({ gate, factor, children }: { gate: string; factor: string | null; children?: React.ReactNode }) {
  const [state, act, busy] = useActionState(checkCode.bind(null, gate, factor), {} as SignInState);
  if (state.locked) return <Locked />;
  return (
    <Screen title="One more step" small>
      {children}
      <form action={act}>
        <label className="lab">6-digit code from your authenticator app<input className="fld code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required autoFocus /></label>
        <Problem text={state.error} />
        <div className="actions"><button className="solid" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button><button type="submit" className="txt" formNoValidate formAction={signOut}>Go back</button></div>
      </form>
    </Screen>
  );
}

function Setup({ gate }: { gate: string }) {
  const [state, setState] = useState<SignInState>({});
  const [busy, start] = useTransition();
  if (state.qr && state.factor) {
    return (
      <Code gate={gate} factor={state.factor}>
        <p className="say">Scan this with an authenticator app, such as Google Authenticator, then type the code it shows.</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="qr" src={state.qr} alt="QR code for your authenticator app" width={200} height={200} />
        <p className="secret">Can’t scan it? Type this key into the app: <b>{state.secret}</b></p>
      </Code>
    );
  }
  return (
    <Screen title="One more step" small>
      <p className="say">Protect the admin with a second step. You need an authenticator app on your phone, and you only set this up once.</p>
      <Problem text={state.error} />
      <div className="actions"><button type="button" className="solid" disabled={busy} onClick={() => start(async () => setState(await startSetup(gate)))}>{busy ? 'Preparing' : 'Show the QR code'}</button><form action={signOut}><button className="txt">Go back</button></form></div>
    </Screen>
  );
}

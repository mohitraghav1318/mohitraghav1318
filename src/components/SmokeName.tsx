'use client';
import { useEffect, useRef } from 'react';

const ORANGE = '#F28C28';
const CREAM = '#F6F0E6';
const SCALE = 0.25; // smoke is soft, so its layer can be a quarter size: far less to draw each frame
const TEXT_WIDTH = 0.955;

// one soft cloud, made once and reused
function cloud() {
  const s = document.createElement('canvas'); s.width = s.height = 200;
  const g = s.getContext('2d')!;
  g.shadowColor = CREAM; g.shadowBlur = 40; g.shadowOffsetX = 1000; g.globalAlpha = 0.6;
  for (const [x, y, r] of [[100, 100, 44], [74, 88, 24], [128, 94, 26], [94, 128, 22], [112, 72, 20]]) { g.beginPath(); g.arc(x - 1000, y, r, 0, 7); g.fill(); }
  return s;
}

// The name, which the pointer paints cream like smoke. The paint thins and disappears on its own.
export function SmokeName({ name }: { name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext('2d')!;
    const layer = document.createElement('canvas');
    const paint = layer.getContext('2d')!;
    const brush = cloud();
    const family = getComputedStyle(el).fontFamily;
    let w = 0, h = 0, size = 250, raf = 0, then = 0, touched = 0, faded = 0, demo = 0;
    let pos: { x: number; y: number } | null = null;
    let to = { x: 0, y: 0 };

    const draw = (alpha: number) => {
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
      g.font = `${size}px ${family}`; g.textAlign = 'center'; g.fillStyle = ORANGE;
      g.fillText(name, w / 2, h * 0.78);
      // colour lands only where there are letters
      g.globalCompositeOperation = 'source-atop'; g.globalAlpha = alpha; g.drawImage(layer, 0, 0, w, h);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    };
    const stamp = (x: number, y: number) => { const s = 200 * size / 250; paint.drawImage(brush, x - s / 2, y - s / 2, s, s); };
    const wake = () => { if (!raf) { then = performance.now(); raf = requestAnimationFrame(frame); } };
    const point = (x: number, y: number) => {
      to = { x, y }; touched = performance.now();
      if (!pos) { pos = { x, y }; stamp(x, y); }
      wake();
    };
    function frame(t: number) {
      const dt = Math.min(50, Math.max(0, t - then)); then = t; raf = 0;
      if (demo) {
        const q = (t - demo) / 1600;
        if (q >= 1) demo = 0;
        else if (q >= 0) point(w * (0.06 + q * 0.88), h * (0.52 + Math.sin(q * 9) * 0.12));
      }
      // the brush eases after the pointer and fills the gap, so a fast move is one unbroken stroke
      if (pos) {
        const ease = 1 - Math.pow(0.72, dt / 16.7), dx = (to.x - pos.x) * ease, dy = (to.y - pos.y) * ease;
        const far = Math.hypot(dx, dy), n = Math.ceil(far / (16 * size / 250));
        if (far > 0.4) for (let i = 1; i <= n; i++) stamp(pos.x + dx * i / n, pos.y + dy * i / n);
        pos = { x: pos.x + dx, y: pos.y + dy };
      }
      faded += dt;
      if (faded > 80) { faded = 0; paint.save(); paint.globalCompositeOperation = 'destination-out'; paint.fillStyle = 'rgba(0,0,0,0.045)'; paint.fillRect(0, 0, w, h); paint.restore(); }
      const alpha = Math.max(0, Math.min(1, 1 - (t - touched - 3000) / 1800));
      draw(alpha);
      if (alpha > 0 || demo) raf ||= requestAnimationFrame(frame);
      else { paint.clearRect(0, 0, w, h); pos = null; }
    }

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      w = el.clientWidth; h = el.clientHeight;
      if (!w) return;
      el.width = w * d; el.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      layer.width = Math.ceil(w * SCALE); layer.height = Math.ceil(h * SCALE); paint.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      g.font = `100px ${family}`; size = 100 * w * TEXT_WIDTH / g.measureText(name).width;
      draw(1);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      demo = 0; point((e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height);
    };
    const lift = () => { pos = null; };
    const down = (e: PointerEvent) => { lift(); move(e); };
    el.addEventListener('pointerenter', lift); el.addEventListener('pointermove', move); el.addEventListener('pointerdown', down);
    const sized = new ResizeObserver(resize);
    sized.observe(el);
    // only the first family: the stand-in font behind it may not exist on this computer, which rejects the load
    document.fonts.load(`100px ${family.split(',')[0]}`).then(resize, resize);
    // one pass across the name when it first comes into view, so visitors learn that it reacts
    const seen = new IntersectionObserver((entries) => {
      if (entries[0].intersectionRatio < 0.6) return;
      seen.disconnect();
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) { demo = performance.now(); wake(); }
    }, { threshold: 0.6 });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(raf); sized.disconnect(); seen.disconnect();
      el.removeEventListener('pointerenter', lift); el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down);
    };
  }, [name]);
  return <canvas ref={canvas} className="smoke" role="img" aria-label={name} />;
}

'use client';
import { useState } from 'react';
import type { Picture } from '@/lib/schema';
import { photos, site } from '@/lib/site';
import { Img } from './Img';
import { Nav } from './Nav';

export type HeroWord = { word: string; line: string; img: Picture; ground: string } | { word: string };

// Pointing at "backends", "interfaces" or "AI tools" swaps the photo for the work behind it.
export function Hero({ words }: { words: [HeroWord, HeroWord, HeroWord] }) {
  const [on, setOn] = useState(-1);
  const shown = words[on];
  const word = (i: number) => {
    const w = words[i];
    if (!('img' in w)) return w.word;
    return (
      <button type="button" className="word" aria-pressed={on === i} onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(-1)} onFocus={() => setOn(i)} onBlur={() => setOn(-1)} onClick={() => setOn(i)}>{w.word}</button>
    );
  };
  return (
    <header className="home">
      <Nav />
      <div className="top">
        <div className="photo">
          <Img pic={photos.train} alt="Mohit on a train, wearing headphones and looking out of the window" sizes="(max-width: 820px) 100vw, 43vw" cover eager />
          {words.map((w, i) => 'img' in w && (
            <div key={w.word} className={on === i ? 'layer on' : 'layer'} aria-hidden="true" style={{ background: w.ground }}>
              <span className="paper"><Img pic={w.img} alt="" sizes="(max-width: 820px) 84vw, 36vw" soon /></span>
            </div>
          ))}
        </div>
        <div className="lines">
          <p className="lead">I build {word(0)}, {word(1)} and <span>{word(2)}.</span></p>
          <p className="line" aria-live="polite">{shown && 'line' in shown ? shown.line : 'Pick a word to see the work behind it.'}</p>
          <div className="actions">
            <a href="#projects" className="solid">See my work</a>
            <a href={`mailto:${site.email}`}>Email me</a>
          </div>
        </div>
      </div>
      <h1 className="name"><span>{site.name}</span></h1>
    </header>
  );
}

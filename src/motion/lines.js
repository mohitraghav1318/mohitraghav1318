// Splits a plain-text paragraph into its rendered lines, each wrapped in an
// overflow mask (.tl > .tl-i) so it can rise into view. revert() puts the
// original text back, so the paragraph reflows normally after the animation.
export function splitLines(el) {
  const original = el.textContent;
  const words = original.trim().split(/\s+/);
  el.textContent = '';
  const spans = words.map((w, i) => {
    const s = document.createElement('span');
    s.textContent = i < words.length - 1 ? `${w} ` : w;
    el.appendChild(s);
    return s;
  });

  const lines = [];
  let top = null;
  spans.forEach((s) => {
    if (s.offsetTop !== top) {
      top = s.offsetTop;
      lines.push([]);
    }
    lines[lines.length - 1].push(s.textContent);
  });

  el.textContent = '';
  const inners = lines.map((parts) => {
    const mask = document.createElement('span');
    mask.className = 'tl';
    const inner = document.createElement('span');
    inner.className = 'tl-i';
    inner.textContent = parts.join('');
    mask.appendChild(inner);
    el.appendChild(mask);
    return inner;
  });

  return {
    lines: inners,
    revert() {
      el.textContent = original;
    },
  };
}

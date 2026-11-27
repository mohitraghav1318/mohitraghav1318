// Card surfaces, cycled by index: [background, text]. Amber stays reserved for actions.
export const tones = [
  ['var(--panel)', 'var(--bone)'],
  ['var(--panel-2)', 'var(--bone)'],
];
export const tone = (i) => tones[i % tones.length];

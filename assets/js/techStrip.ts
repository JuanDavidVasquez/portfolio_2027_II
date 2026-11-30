import { stack, techGraphic } from './stack';

// The list is rendered twice so the marquee can loop by sliding exactly half its width.
// The copy is hidden from assistive tech, which reads the first pass only.
export function initTechStrip(root: ParentNode = document) {
  const track = root.querySelector<HTMLElement>('.tech-strip__track');
  if (!track) return;

  const items = (hidden: boolean) =>
    stack
      .map(
        (tech) =>
          `<li class="tech-strip__item"${hidden ? ' aria-hidden="true"' : ''}>${techGraphic(tech, 'tech-strip__short')}<span>${tech.label}</span></li>`,
      )
      .join('');

  track.innerHTML = items(false) + items(true);
}

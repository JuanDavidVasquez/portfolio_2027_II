import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { t } from '../../i18n';
import { countUp, reveal } from '../reveal';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The manifesto is split into word spans, so it can't use data-i18n (translate() would overwrite the
// spans with plain text). Words wrapped in *asterisks* in the locale are the highlighted phrase.
function renderManifesto(el: HTMLElement) {
  const text = t(el.dataset.manifesto!) ?? el.textContent ?? '';
  const words = text.split(/(\*[^*]+\*)/).flatMap((part) => {
    const hl = part.startsWith('*');
    return part
      .replace(/\*/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ word, hl }));
  });
  // Punctuation right after a highlight stays glued to it instead of becoming a word of its own.
  el.innerHTML = words
    .map(({ word, hl }, i) => {
      const span = `<span class="manifesto__word${hl ? ' is-hl' : ''}">${word}</span>`;
      return i > 0 && !/^[,.:;!?]/.test(word) ? ` ${span}` : span;
    })
    .join('');
  return el.querySelectorAll<HTMLElement>('.manifesto__word');
}

// Words light up in reading order as the paragraph scrolls through the viewport.
function initManifesto(root: HTMLElement) {
  const el = root.querySelector<HTMLElement>('[data-manifesto]');
  if (!el) return;

  let tween: gsap.core.Tween | undefined;
  const build = () => {
    tween?.scrollTrigger?.kill();
    tween?.kill();
    const words = renderManifesto(el);
    if (reduced()) return;
    tween = gsap.fromTo(
      words,
      { opacity: 0.15 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 35%', scrub: 0.6 },
      },
    );
  };

  build();
  // Re-split when the language changes; setLang() updates <html lang>.
  const observer = new MutationObserver(build);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  return () => observer.disconnect();
}

// Experience cards stick one after another; the ones underneath shrink and dim like a dealt deck.
function initExperience(root: HTMLElement) {
  const stack = root.querySelector<HTMLElement>('.xp__stack');
  if (!stack) return;
  const cards = gsap.utils.toArray<HTMLElement>('.xp__card', stack);
  const n = cards.length;

  if (reduced()) return;

  ScrollTrigger.create({
    trigger: stack,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: ({ progress }) => {
      cards.forEach((card, i) => {
        const target = 1 - (n - 1 - i) * 0.04;
        const p = gsap.utils.clamp(0, 1, (progress - i / n) / (1 - i / n));
        gsap.set(card, { scale: 1 + (target - 1) * p, filter: `brightness(${1 - 0.45 * p * (i < n - 1 ? 1 : 0)})` });
      });
    },
  });

  // Each card's content rises in as the card arrives at its slot.
  cards.forEach((card) => {
    gsap.from(card.querySelectorAll('.xp__index, h3, .about-page__period, li'), {
      y: 18,
      autoAlpha: 0,
      duration: 0.6,
      stagger: 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: card, start: 'top 75%' },
    });
  });
}

export function initAbout(container: HTMLElement) {
  return gsap.context(() => {
    const text = container.querySelectorAll('.about-hero__text > *');
    const portrait = container.querySelector<HTMLElement>('.about-hero__portrait');

    if (reduced()) {
      gsap.set([...text, portrait], { autoAlpha: 1 });
    } else {
      gsap.from(text, {
        y: 24,
        autoAlpha: 0,
        filter: 'blur(8px)',
        duration: 0.9,
        stagger: 0.09,
        delay: 0.2,
        ease: 'power3.out',
      });
      if (portrait) {
        // Settle-zoom entrance, then a slow drift against the scroll.
        gsap.from(portrait, { autoAlpha: 0, scale: 1.08, filter: 'blur(14px)', duration: 1.4, delay: 0.35, ease: 'power3.out' });
        gsap.to(portrait.querySelector('img'), {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: { trigger: portrait, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
    }

    countUp(container);
    reveal(container);
    initExperience(container);
    return initManifesto(container);
  }, container);
}

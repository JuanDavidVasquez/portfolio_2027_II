import gsap from 'gsap';
import { markReady } from './ready';

const directions = {
  right: { x: '60vw' },
  left: { x: '-60vw' },
  top: { y: '-70vh' },
  bottom: { y: '70vh' },
};

// Scoped to the Barba container: during a transition the outgoing page is still in the DOM.
export function initHero(root: ParentNode = document) {
  const hero = root.querySelector<HTMLElement>('.hero');
  if (!hero) return;

  const content = hero.querySelector<HTMLElement>('.hero__content');
  // Title and description move as one block so they stay together while scaling.
  const title = content?.querySelector<HTMLElement>('.hero__heading');
  if (!content || !title) return;

  const items = gsap.utils.toArray<HTMLElement>('.hero__item', hero);
  const dim = hero.querySelector<HTMLElement>('.hero__dim');
  const glows = gsap.utils.toArray<HTMLElement>('.hero__glow', hero);
  const outro = hero.querySelectorAll<HTMLElement>('.hero__tagline, .hero__actions');

  // Reduced motion: the finished scene, no pin and no scrubbing.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set([title, ...items, ...glows, ...outro], { autoAlpha: 1 });
    if (dim) gsap.set(dim, { opacity: 0 });
    markReady();
    return;
  }

  // Offsets are layout-based (not getBoundingClientRect) so the current transform doesn't skew them on refresh.
  const centerX = () =>
    hero.clientWidth / 2 - (content.offsetLeft + title.offsetLeft + title.offsetWidth / 2);
  const centerY = () =>
    hero.clientHeight / 2 - (content.offsetTop + title.offsetTop + title.offsetHeight / 2);
  const centerScale = () => Math.min((hero.clientWidth * 0.85) / title.offsetWidth, 4);

  // The intro must not touch the block's transform: it is owned by placeTitle.
  gsap.from(title, {
    autoAlpha: 0,
    filter: 'blur(12px)',
    duration: 1.2,
    delay: 0.2,
    ease: 'power3.out',
  });
  gsap.from(title.querySelector('p'), {
    autoAlpha: 0,
    y: 16,
    duration: 1,
    delay: 0.7,
    ease: 'power3.out',
  });

  // Written straight to the style (not via a GSAP tween) because ScrollTrigger reverts
  // GSAP-managed transforms on refresh, which dropped the centered start state.
  const titleEase = gsap.parseEase('power2.inOut');
  const placeTitle = (time: number) => {
    const rest = 1 - titleEase(gsap.utils.clamp(0, 1, time));
    const scale = 1 + (centerScale() - 1) * rest;
    title.style.transformOrigin = '50% 50%';
    title.style.transform = `translate(${centerX() * rest}px, ${centerY() * rest}px) scale(${scale})`;
  };

  const tl = gsap.timeline({
    defaults: { duration: 1, ease: 'power2.out' },
    onUpdate: () => placeTitle(tl.time()),
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: '+=150%',
      pin: true,
      scrub: 1,
      onRefresh: (self) => placeTitle(self.animation?.time() ?? 0),
    },
  });

  placeTitle(0);

  items.forEach((item, i) => {
    const from = item.dataset.from as keyof typeof directions;
    tl.from(item, { ...directions[from], autoAlpha: 0 }, i * 0.3);
  });

  // Lights on: the room brightens while the desk is set, and each screen flickers on as it lands
  // (monitor is item 0, laptop item 2; each item takes 1s to arrive).
  if (dim) tl.to(dim, { opacity: 0, duration: items.length * 0.3, ease: 'power1.inOut' }, 0.4);
  gsap.set(glows, { autoAlpha: 0 });
  glows.forEach((glow, i) => {
    tl.to(glow, { keyframes: { autoAlpha: [0.9, 0.35, 1], easeEach: 'none' }, duration: 0.5 }, 1 + i * 0.6);
  });

  // The pitch arrives last, once the desk is set and the title has settled beside it.
  tl.from(outro, { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.15 }, '-=0.6');

  markReady();
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reveal } from '../reveal';
import { initArchitecture } from '../architecture';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Wraps each word in a span. Translation replaces textContent, so callers re-split after a language change.
function splitWords(el: HTMLElement) {
  const words = (el.textContent ?? '').trim().split(/\s+/);
  el.textContent = '';
  words.forEach((word, i) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = word;
    el.append(span, i < words.length - 1 ? ' ' : '');
  });
  return Array.from(el.querySelectorAll<HTMLElement>('.word'));
}

// Runs `build` now and again whenever i18n rewrites the element's text, killing the previous tweens.
function onText(ctx: gsap.Context, el: HTMLElement, build: (words: HTMLElement[]) => gsap.core.Animation | void) {
  let anim: gsap.core.Animation | void;
  const run = () => {
    observer.disconnect();
    if (anim) {
      (anim as gsap.core.Tween).scrollTrigger?.kill();
      anim.kill();
    }
    anim = build(splitWords(el));
    observer.observe(el, { childList: true });
  };
  // ctx.add keeps tweens rebuilt after a language change inside the page context Barba reverts.
  const observer = new MutationObserver(() => ctx.add(run));
  run();
  return () => observer.disconnect();
}

export function initProject(container: HTMLElement) {
  const cleanups: (() => void)[] = [];
  const motion = !reducedMotion();

  // Ghost word: the cover monogram (AML, RAG...) repeated huge behind the intro.
  const intro = container.querySelector<HTMLElement>('.project-page__intro');
  const mono = container.querySelector('.project-cover span')?.textContent?.trim();
  if (intro && mono && !intro.querySelector('.project-page__ghost')) {
    const ghost = document.createElement('span');
    ghost.className = 'project-page__ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = mono;
    intro.prepend(ghost);
  }

  // Structure shared by every case study, built once from the existing markup.
  const sectionEls = container.querySelectorAll<HTMLElement>('.project-page__section');
  container.style.setProperty('--section-total', `"${String(sectionEls.length).padStart(2, '0')}"`);
  container.querySelectorAll<HTMLElement>('.project-page__highlights > li').forEach((li, i) => {
    li.style.setProperty('--i', String(i));
  });
  // Result sits in a panel over the cover's media (same clip/image as the projects grid).
  const resultEl = container.querySelector<HTMLElement>('.project-page__result');
  if (resultEl && !resultEl.closest('.project-page__result-panel')) {
    const panel = document.createElement('div');
    panel.className = 'project-page__result-panel';
    const media = container.querySelector('.project-page__cover video, .project-page__cover img');
    if (media) {
      const clone = media.cloneNode() as HTMLVideoElement | HTMLImageElement;
      clone.setAttribute('aria-hidden', 'true');
      if (clone instanceof HTMLImageElement) clone.loading = 'lazy';
      else clone.muted = true;
      panel.append(clone);
    }
    resultEl.replaceWith(panel);
    panel.append(resultEl);
  }

  const ctx: gsap.Context = gsap.context(() => {
    // Animated architecture diagram (built inside the context so its ScrollTrigger is reverted with the page).
    initArchitecture(container, motion);

    // Blur-rise entrance.
    gsap.from(container.querySelectorAll('.project-page__intro > :not(.project-page__ghost)'), {
      y: 28,
      autoAlpha: 0,
      filter: motion ? 'blur(10px)' : 'none',
      duration: motion ? 1 : 0.01,
      stagger: 0.08,
      delay: 0.2,
      ease: 'power3.out',
      clearProps: 'filter',
    });

    if (!motion) {
      gsap.set('.project-page__ghost', { autoAlpha: 1 });
      reveal(container);
      return;
    }

    gsap.fromTo(
      '.project-page__ghost',
      { autoAlpha: 0, scale: 1.08 },
      { autoAlpha: 1, scale: 1, duration: 1.6, delay: 0.1, ease: 'power3.out' },
    );
    gsap.to('.project-page__ghost', {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true },
    });

    // Cover drifts and the monogram scales as it passes.
    const cover = container.querySelector('.project-page__cover');
    if (cover) {
      const media = cover.querySelector('video, img') ?? cover.querySelector('span');
      gsap.fromTo(
        media,
        { scale: 1.15 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: cover, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
      // Same clip as the projects grid; here it plays while the cover is on screen.
      const video = cover.querySelector('video');
      if (video) {
        ScrollTrigger.create({
          trigger: cover,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: ({ isActive }) => (isActive ? void video.play().catch(() => {}) : video.pause()),
        });
      }
    }

    // Context paragraph: words fill from grey to white at reading pace.
    const sections = container.querySelectorAll<HTMLElement>('.project-page__section');
    const context = sections[0]?.querySelector<HTMLElement>('p');
    if (context) {
      cleanups.push(
        onText(ctx, context, (words) =>
          gsap.fromTo(
            words,
            { opacity: 0.18 },
            {
              opacity: 1,
              stagger: 0.1,
              ease: 'none',
              scrollTrigger: { trigger: context, start: 'top 80%', end: 'bottom 45%', scrub: true },
            },
          ),
        ),
      );
    }

    // Each section: accent hairline draws across, then the heading rises out of a slot.
    sections.forEach((section) => {
      const st = { trigger: section, start: 'top 80%' };
      gsap.fromTo(section, { '--line': 0 }, { '--line': 1, duration: 1.2, ease: 'power3.inOut', scrollTrigger: st });
      gsap.from(section.querySelector('h2'), {
        yPercent: 60,
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.9,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'clipPath,transform',
        scrollTrigger: st,
      });
    });

    // Highlights: cards rise in; on desktop they stick and the ones underneath shrink (scroll.md #5).
    gsap.utils.toArray<HTMLElement>('.project-page__highlights', container).forEach((list) => {
      const cards = Array.from(list.children) as HTMLElement[];
      gsap.from(cards, {
        y: 40,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: list, start: 'top 85%' },
      });
      gsap.matchMedia().add('(min-width: 768px)', () => {
        cards.slice(0, -1).forEach((card, i) => {
          gsap.to(card, {
            scale: 1 - (cards.length - 1 - i) * 0.04,
            filter: 'brightness(0.6)',
            ease: 'none',
            scrollTrigger: { trigger: cards[i + 1], start: 'top 90%', end: 'top 30%', scrub: true },
          });
        });
      });
    });

    // Result panel: background media settles and plays while visible.
    const panel = container.querySelector<HTMLElement>('.project-page__result-panel');
    const panelMedia = panel?.querySelector<HTMLElement>('video, img');
    if (panel && panelMedia) {
      gsap.fromTo(
        panelMedia,
        { scale: 1.2 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
      if (panelMedia instanceof HTMLVideoElement) {
        ScrollTrigger.create({
          trigger: panel,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: ({ isActive }) => (isActive ? void panelMedia.play().catch(() => {}) : panelMedia.pause()),
        });
      }
    }

    // Result: the closing statement exhales in word by word.
    const result = container.querySelector<HTMLElement>('.project-page__result');
    if (result) {
      cleanups.push(
        onText(ctx, result, (words) =>
          gsap.from(words, {
            y: 18,
            autoAlpha: 0,
            filter: 'blur(8px)',
            duration: 0.8,
            stagger: 0.04,
            ease: 'power3.out',
            clearProps: 'filter',
            scrollTrigger: { trigger: result, start: 'top 85%' },
          }),
        ),
      );
    }

    reveal(container);
  }, container);

  // Barba calls revert(); observers must stop with it.
  const revert = ctx.revert.bind(ctx);
  ctx.revert = () => {
    cleanups.forEach((fn) => fn());
    return revert();
  };
  return ctx;
}

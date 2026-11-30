import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { t } from '../../i18n';
import { hoverVideos } from '../media';
import { markReady } from '../ready';

type View = 'carousel' | 'grid';

// Wheel tuning. Movement accumulates until WHEEL_THRESHOLD (≈2 mouse notches, or a deliberate trackpad
// swipe), then one project moves. Further input is ignored until the wheel has been still for
// GESTURE_END_MS and STEP_COOLDOWN_MS has passed, so one spin or one inertia tail never moves two.
const WHEEL_THRESHOLD = 160;
const GESTURE_END_MS = 350;
const STEP_COOLDOWN_MS = 900;
// Firefox can report lines or pages instead of pixels.
const DELTA_MODE_PX = [1, 40, 800];
const SWIPE_MIN_PX = 40;
const IMAGE_CYCLE_MS = 5000;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n: number) => String(n).padStart(2, '0');

export function initProjects(container: HTMLElement) {
  return gsap.context(() => {
    const root = document.documentElement;
    const show = container.querySelector<HTMLElement>('.showcase');
    const index = container.querySelector<HTMLElement>('.projects-index');
    const toggle = container.querySelector<HTMLButtonElement>('.view-toggle');
    if (!show || !index || !toggle) return;

    const slides = gsap.utils.toArray<HTMLElement>('.showcase__slide', show);
    const bgs = gsap.utils.toArray<HTMLElement>('.showcase__bg', show);
    const dots = gsap.utils.toArray<HTMLButtonElement>('.showcase__dot', show);
    const prevBtn = show.querySelector<HTMLButtonElement>('[data-prev]');
    const nextBtn = show.querySelector<HTMLButtonElement>('[data-next]');
    const current = show.querySelector<HTMLElement>('.showcase__current');
    const parts = (i: number) => slides[i].querySelectorAll<HTMLElement>('[data-part]');

    let active = 0;
    let view: View = new URLSearchParams(location.search).get('view') === 'grid' ? 'grid' : 'carousel';
    let busy = false;
    let swap: gsap.core.Timeline | undefined;
    let cycle: number | undefined;

    // ---------- carousel ----------

    const syncUi = () => {
      slides.forEach((slide, i) => {
        const on = i === active;
        slide.classList.toggle('is-active', on);
        slide.toggleAttribute('inert', !on);
        slide.setAttribute('aria-hidden', String(!on));
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === active);
        if (i === active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (prevBtn) prevBtn.disabled = active === 0;
      if (nextBtn) nextBtn.disabled = active === slides.length - 1;
    };

    // Background clips are heavy (8–24 MB), so only the active one plays and only its neighbour preloads.
    const videoOf = (i: number) => bgs[i]?.querySelector<HTMLVideoElement>('video[data-src]') ?? null;
    const load = (video: HTMLVideoElement, preload: 'auto' | 'metadata') => {
      if (video.src) return;
      video.preload = preload;
      video.addEventListener('loadeddata', () => video.classList.add('is-loaded'), { once: true });
      video.src = video.dataset.src!;
    };
    const syncVideos = (playing: boolean) => {
      bgs.forEach((_, i) => {
        const video = videoOf(i);
        if (video && (i !== active || !playing)) video.pause();
      });
      const video = videoOf(active);
      if (video && playing) {
        load(video, 'auto');
        // Reduced motion keeps the first frame instead of a looping clip.
        if (!reducedMotion()) void video.play().catch(() => {});
      }
      const neighbour = videoOf(active + 1);
      if (neighbour && playing) load(neighbour, 'auto');
    };

    // Projects with several images slowly crossfade through them while they are on screen.
    const startCycle = () => {
      window.clearInterval(cycle);
      const imgs = bgs[active].querySelectorAll('img');
      if (imgs.length < 2 || reducedMotion()) return;
      let shown = 0;
      cycle = window.setInterval(() => {
        const next = (shown + 1) % imgs.length;
        gsap.set(imgs[next], { zIndex: 1 });
        gsap.set(imgs[shown], { zIndex: 0 });
        gsap.fromTo(imgs[next], { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' });
        shown = next;
      }, IMAGE_CYCLE_MS);
    };

    const go = (target: number) => {
      if (target < 0 || target >= slides.length || target === active || busy) return;
      const from = active;
      const dir = target > from ? 1 : -1;
      active = target;
      busy = true;

      // A swap still running is finished at once so two never fight over the same elements.
      swap?.progress(1);
      syncUi();
      syncVideos(true);
      // Only the outgoing and incoming layers may be visible. GSAP leaves an inline `visibility`
      // on every layer it has faded in, which overrides the CSS, so the rest are hidden explicitly
      // (otherwise a previously seen layer, later in the DOM, shows through the crossfade).
      bgs.forEach((bg, i) => {
        if (i === from || i === target) return;
        bg.classList.remove('is-active');
        gsap.set(bg, { autoAlpha: 0, zIndex: 0 });
      });
      bgs[target].classList.add('is-active');
      gsap.set(bgs[target], { zIndex: 2 });
      gsap.set(bgs[from], { zIndex: 1, autoAlpha: 1 });
      const hideFrom = () => {
        bgs[from].classList.remove('is-active');
        gsap.set(bgs[from], { autoAlpha: 0, zIndex: 0 });
      };

      const rollNumber = () => {
        if (current) current.textContent = pad(target + 1);
      };

      if (reducedMotion()) {
        gsap.set(parts(target), { autoAlpha: 1, y: 0 });
        gsap.set(bgs[target], { autoAlpha: 1, scale: 1 });
        hideFrom();
        rollNumber();
        busy = false;
        startCycle();
        return;
      }

      swap = gsap
        .timeline({
          onComplete: () => {
            hideFrom();
            startCycle();
          },
        })
        // Background: the new image settles in over the old one.
        .fromTo(bgs[target], { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'power2.out' }, 0)
        // Copy: old lines leave in the travel direction, new ones arrive from the other side.
        .to(parts(from), { y: -24 * dir, autoAlpha: 0, duration: 0.32, stagger: 0.03, ease: 'power2.in' }, 0)
        .fromTo(
          parts(target),
          { y: 32 * dir, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.07, ease: 'power3.out' },
          0.3,
        )
        .to(current, { yPercent: -40 * dir, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, 0)
        .call(rollNumber, [], 0.25)
        .fromTo(current, { yPercent: 40 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' }, 0.25)
        // Input unlocks before the timeline ends so browsing feels responsive.
        .call(() => (busy = false), [], 0.75);
    };

    const next = () => go(active + 1);
    const prev = () => go(active - 1);

    let lastWheel = 0;
    let lastStep = -Infinity;
    let armed = true;
    let travel = 0;
    const onWheel = (event: WheelEvent) => {
      if (view !== 'carousel') return;
      event.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;

      // A pause ends the gesture: start counting afresh, and re-arm once the cooldown is over.
      if (gap > GESTURE_END_MS) {
        travel = 0;
        if (now - lastStep > STEP_COOLDOWN_MS) armed = true;
      }
      if (!armed || busy) return;

      const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const delta = raw * DELTA_MODE_PX[event.deltaMode];
      // Reversing direction mid-gesture cancels what was built up the other way.
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0;
      travel += delta;
      if (Math.abs(travel) < WHEEL_THRESHOLD) return;

      const forward = travel > 0;
      armed = false;
      travel = 0;
      lastStep = now;
      if (forward) next();
      else prev();
    };

    let touchY = 0;
    let touchX = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0].clientY;
      touchX = event.touches[0].clientX;
    };
    const onTouchEnd = (event: TouchEvent) => {
      const dy = touchY - event.changedTouches[0].clientY;
      const dx = touchX - event.changedTouches[0].clientX;
      const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      if (Math.abs(delta) < SWIPE_MIN_PX) return;
      if (delta > 0) next();
      else prev();
    };

    const onKey = (event: KeyboardEvent) => {
      if (view !== 'carousel' || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable]')) return;
      const key = event.key;
      if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(key) || (key === ' ' && !target.closest('button, a'))) next();
      else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(key)) prev();
      else if (key === 'Home') go(0);
      else if (key === 'End') go(slides.length - 1);
      else return;
      event.preventDefault();
    };

    const onRailClick = (event: MouseEvent) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!button) return;
      if (button.hasAttribute('data-prev')) prev();
      else if (button.hasAttribute('data-next')) next();
      else if (button.dataset.goto) go(Number(button.dataset.goto));
    };

    const intro = () => {
      if (reducedMotion()) {
        gsap.set(parts(active), { autoAlpha: 1 });
        return;
      }
      gsap.fromTo(bgs[active], { scale: 1.06 }, { scale: 1, duration: 1.8, ease: 'power2.out' });
      gsap.fromTo(
        parts(active),
        { y: 28, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08, delay: 0.25, ease: 'power3.out' },
      );
    };

    // ---------- view switch ----------

    const applyView = (next: View) => {
      view = next;
      container.dataset.view = next;
      root.classList.toggle('is-locked', next === 'carousel');
      toggle.setAttribute('aria-pressed', String(next === 'grid'));
      const labelKey = next === 'grid' ? 'projects.showcase.slides' : 'projects.showcase.grid';
      toggle.dataset.i18nAttr = `aria-label:${labelKey}`;
      toggle.setAttribute('aria-label', t(labelKey) ?? '');

      const url = new URL(location.href);
      if (next === 'grid') url.searchParams.set('view', 'grid');
      else url.searchParams.delete('view');
      history.replaceState(history.state, '', url);
      window.scrollTo(0, 0);

      if (next === 'carousel') startCycle();
      else window.clearInterval(cycle);
      syncVideos(next === 'carousel');
    };

    const showGrid = (animate: boolean) => {
      ScrollTrigger.refresh();
      if (!animate || reducedMotion()) return;
      gsap.from(index.querySelectorAll('.projects-index__intro > *, .project-card'), {
        y: 28,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    };

    const switchView = () => {
      const target: View = view === 'carousel' ? 'grid' : 'carousel';
      const leaving = view === 'carousel' ? show : index;
      if (reducedMotion()) {
        applyView(target);
        if (target === 'grid') showGrid(false);
        return;
      }
      gsap.to(leaving, {
        autoAlpha: 0,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => {
          gsap.set(leaving, { clearProps: 'opacity,visibility' });
          applyView(target);
          if (target === 'grid') showGrid(true);
          else intro();
        },
      });
    };

    // ---------- wire up ----------

    syncUi();
    applyView(view);
    hoverVideos(index);
    if (view === 'carousel') intro();
    else showGrid(true);
    markReady();

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    show.addEventListener('touchstart', onTouchStart, { passive: true });
    show.addEventListener('touchend', onTouchEnd);
    show.querySelector('.showcase__rail')?.addEventListener('click', onRailClick as EventListener);
    toggle.addEventListener('click', switchView);

    // Runs when Barba leaves the page (context.revert): nothing may keep locking or listening.
    return () => {
      window.clearInterval(cycle);
      syncVideos(false);
      root.classList.remove('is-locked');
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      show.removeEventListener('touchstart', onTouchStart);
      show.removeEventListener('touchend', onTouchEnd);
      toggle.removeEventListener('click', switchView);
    };
  }, container);
}

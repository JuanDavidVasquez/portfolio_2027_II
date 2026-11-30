// Card covers hold a paused clip showing one frame; it plays only while the card is hovered.
// Touch screens and reduced motion keep the still frame.
export function hoverVideos(scope: ParentNode) {
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  scope.querySelectorAll<HTMLElement>('.project-card').forEach((card) => {
    const video = card.querySelector('video');
    if (!video) return;
    card.addEventListener('pointerenter', () => void video.play().catch(() => {}));
    card.addEventListener('pointerleave', () => video.pause());
  });
}

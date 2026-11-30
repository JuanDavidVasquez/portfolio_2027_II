// The inline script in index.html and projects/index.html hides animated pieces under :root.js and
// drops that class after 4s unless this flag is set, so a page whose JS never boots still shows.
export function markReady() {
  (window as Window & { __appReady?: boolean }).__appReady = true;
}

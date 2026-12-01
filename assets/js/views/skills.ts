import gsap from 'gsap';
import { t } from '../../i18n';
import { countUp, reveal } from '../reveal';
import { categories, projectPage, type ProjectSlug, type Skill } from '../skills';
import { techGraphic } from '../stack';

// Rendered text keeps its data-i18n key so a later language switch retranslates it in place.
const translatable = (tag: string, key: string, fallback: string, attrs = '') =>
  `<${tag} data-i18n="${key}"${attrs}>${t(key) ?? fallback}</${tag}>`;

// Case studies link to their page; other work is a plain label.
function renderProject(slug: ProjectSlug) {
  const page = projectPage[slug];
  return page
    ? translatable('a', `skills.projects.${slug}`, slug, ` href="../projects/${page}/" class="chip skill-card__project"`)
    : translatable('span', `skills.projects.${slug}`, slug, ' class="chip skill-card__project"');
}

function renderSkill(skill: Skill) {
  const name = skill.key
    ? translatable('h3', `skills.items.${skill.key}`, skill.label, ' class="skill-card__name"')
    : `<h3 class="skill-card__name">${skill.label}</h3>`;
  const detail = skill.detail ? `<p class="skill-card__detail">${skill.detail}</p>` : '';
  const projects = skill.projects?.length
    ? `<ul class="chips" aria-label="${t('skills.usedIn')}" data-i18n-attr="aria-label:skills.usedIn">
        ${skill.projects.map((slug) => `<li>${renderProject(slug)}</li>`).join('')}
      </ul>`
    : '';

  return `<li class="skill-card">
    <span class="skill-card__icon">${techGraphic(skill, 'skill-card__short')}</span>
    ${name}
    ${detail}
    ${projects}
  </li>`;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function initSkills(container: HTMLElement) {
  const groups = container.querySelector<HTMLElement>('.skills-page__groups')!;
  // Same "01 / 04" counter as the About experience cards, so both pages read as one system.
  groups.innerHTML = categories
    .map(
      (category, i) => `<section class="skills-page__group" id="${category.id}">
        <header class="skills-page__head">
          <span class="skills-page__index">${pad(i + 1)} / ${pad(categories.length)}</span>
          ${translatable('h2', `skills.categories.${category.id}`, category.id)}
          <span class="skills-page__count">${pad(category.skills.length)}</span>
        </header>
        <ul class="skills-page__grid">${category.skills.map(renderSkill).join('')}</ul>
      </section>`,
    )
    .join('');

  // The tech count comes from the data, so the stat can't drift from the cards below it.
  const techs = container.querySelector<HTMLElement>('[data-skill-total]');
  if (techs) techs.dataset.count = techs.textContent = String(categories.reduce((n, c) => n + c.skills.length, 0));

  // Groups are rendered by JS, so the browser can't jump to /skills/#ai on its own.
  const id = location.hash.slice(1);
  const target = id ? container.querySelector(`#${CSS.escape(id)}`) : null;
  if (target) requestAnimationFrame(() => target.scrollIntoView());

  return gsap.context(() => {
    gsap.from(container.querySelectorAll('.skills-page__intro > *'), {
      y: 24,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.1,
      delay: 0.2,
      ease: 'power3.out',
    });
    reveal(container);
    // Cards rise one after another as each group enters, instead of the grid landing as one block.
    container.querySelectorAll('.skills-page__grid').forEach((grid) => {
      gsap.from(grid.children, {
        y: 24,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,translate',
        scrollTrigger: { trigger: grid, start: 'top 85%' },
      });
    });
    // Wait for the intro fade-in, otherwise the count finishes while the stats are still invisible.
    countUp(container, { delay: 0.9, duration: 2 });
  }, container);
}

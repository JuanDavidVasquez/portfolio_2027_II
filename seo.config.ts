import { readFileSync } from 'node:fs';
import type { Plugin, HtmlTagDescriptor } from 'vite';

// Public URL of the deployed site (trailing slash). Override with SITE_URL when the domain changes.
export const SITE_URL = (process.env.SITE_URL ?? 'https://juandavidvasquez.github.io/portfolio_2027_II/').replace(/\/?$/, '/');

const SITE_NAME = 'Juan Vasquez · Software Engineer';
const OG_IMAGE = 'og/og-image.jpg';
const OG_IMAGE_ALT = 'Juan David Vásquez · Senior Full Stack Software Engineer';

const es = JSON.parse(readFileSync(new URL('./assets/i18n/locales/es.json', import.meta.url), 'utf8'));
const project = (slug: string) => es.projects.items[slug].tagline as string;

interface PageSeo {
  description: string;
  type?: 'website' | 'profile' | 'article';
  noindex?: boolean;
  priority?: number;
}

// Keyed by route (path relative to the site root). Titles stay in each HTML <title>.
const pages: Record<string, PageSeo> = {
  '': {
    description: 'Juan David Vásquez, Senior Full Stack Software Engineer en Bogotá. Diseño y despliego APIs, frontends y sistemas de IA que llegan a producción.',
    type: 'profile',
    priority: 1,
  },
  'about/': {
    description: 'Más de 8 años construyendo aplicaciones web escalables con TypeScript, NestJS, Vue y AWS. Experiencia, formación y especialidades de Juan David Vásquez.',
    type: 'profile',
    priority: 0.8,
  },
  'skills/': {
    description: 'Stack técnico de Juan David Vásquez: TypeScript, Node.js, NestJS, Nuxt, Vue, React, AWS, Docker, IA aplicada (RAG, LangChain) y visión por computadora.',
    priority: 0.7,
  },
  'projects/': {
    description: 'Proyectos en producción: verificación empresarial AML, asistente agrícola con IA, sistema electoral en tiempo real, auditoría de cuentas médicas, gestión de partidos políticos, intranet de RR. HH., sistema de cafetería y plataforma de adopción de animales.',
    priority: 0.9,
  },
  'projects/business-verification/': { description: project('business-verification'), type: 'article', priority: 0.7 },
  'projects/agro-assistant/': { description: project('agro-assistant'), type: 'article', priority: 0.7 },
  'projects/elections/': { description: project('elections'), type: 'article', priority: 0.7 },
  'projects/onelessonperday/': { description: project('onelessonperday'), type: 'article', priority: 0.7 },
  'projects/hospital-audit/': { description: project('hospital-audit'), type: 'article', priority: 0.7 },
  'projects/party-network/': { description: project('party-network'), type: 'article', priority: 0.7 },
  'projects/intranet/': { description: project('intranet'), type: 'article', priority: 0.7 },
  'projects/cafeteria-system/': { description: project('cafeteria-system'), type: 'article', priority: 0.7 },
  'projects/portfolio/': { description: project('portfolio'), type: 'article', priority: 0.7 },
  '404.html': { description: 'Página no encontrada.', noindex: true },
};

const routeOf = (htmlPath: string) => htmlPath.replace(/^\//, '').replace(/index\.html$/, '');

const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' });

function tagsFor(route: string, title: string): HtmlTagDescriptor[] {
  const page = pages[route];
  if (!page) return [];
  const url = SITE_URL + route;
  const image = SITE_URL + OG_IMAGE;

  const tags: HtmlTagDescriptor[] = [
    meta({ name: 'description', content: page.description }),
    meta({ name: 'author', content: 'Juan David Vásquez' }),
    meta({ name: 'theme-color', content: '#0f0f12' }),
  ];

  if (page.noindex) return [...tags, meta({ name: 'robots', content: 'noindex' })];

  tags.push(
    meta({ name: 'robots', content: 'index, follow, max-image-preview:large' }),
    { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
    meta({ property: 'og:type', content: page.type ?? 'website' }),
    meta({ property: 'og:site_name', content: SITE_NAME }),
    meta({ property: 'og:title', content: title }),
    meta({ property: 'og:description', content: page.description }),
    meta({ property: 'og:url', content: url }),
    meta({ property: 'og:image', content: image }),
    meta({ property: 'og:image:secure_url', content: image }),
    meta({ property: 'og:image:type', content: 'image/jpeg' }),
    meta({ property: 'og:image:width', content: '1200' }),
    meta({ property: 'og:image:height', content: '630' }),
    meta({ property: 'og:image:alt', content: OG_IMAGE_ALT }),
    meta({ property: 'og:locale', content: 'es_CO' }),
    meta({ property: 'og:locale:alternate', content: 'en_US' }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:title', content: title }),
    meta({ name: 'twitter:description', content: page.description }),
    meta({ name: 'twitter:image', content: image }),
    meta({ name: 'twitter:image:alt', content: OG_IMAGE_ALT }),
  );

  if (route === '') {
    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Juan David Vásquez',
      jobTitle: 'Senior Full Stack Software Engineer',
      url: SITE_URL,
      image,
      address: { '@type': 'PostalAddress', addressLocality: 'Bogotá', addressCountry: 'CO' },
      sameAs: ['https://github.com/JuanDavidVasquez', 'https://www.linkedin.com/in/juan-david-vasquez-73778126/'],
      knowsAbout: ['TypeScript', 'Node.js', 'NestJS', 'Vue', 'Nuxt', 'React', 'AWS', 'Docker', 'RAG', 'LangChain', 'OCR'],
    };
    tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(person), injectTo: 'head' });
  }

  return tags;
}

export function seo(): Plugin {
  return {
    name: 'seo',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? SITE_NAME;
        // 404.html carries its own noindex; drop it so the plugin's tags are the only ones.
        const cleaned = html.replace(/\s*<meta name="robots"[^>]*>/, '');
        return { html: cleaned, tags: tagsFor(routeOf(ctx.path), title) };
      },
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      const urls = Object.entries(pages)
        .filter(([, page]) => !page.noindex)
        .map(([route, page]) =>
          `  <url><loc>${SITE_URL + route}</loc><lastmod>${today}</lastmod><priority>${page.priority ?? 0.5}</priority></url>`,
        );
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`,
      });
    },
  };
}

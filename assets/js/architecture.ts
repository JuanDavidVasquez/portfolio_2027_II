import gsap from 'gsap';
import { t } from '../i18n';

// Animated architecture diagram per case study, inspired by archify (github.com/tt-a1i/archify):
// typed nodes on a grid, connections with packets flowing along them. Sublabels are i18n keys (projects.arch.*).

type Kind = 'client' | 'edge' | 'service' | 'data' | 'external' | 'realtime';
type Node = { id: string; label: string; sub: string; kind: Kind; at: [col: number, row: number] };
type Edge = { from: string; to: string; label?: string; dashed?: boolean; both?: boolean };
type Diagram = { nodes: Node[]; edges: Edge[] };

const SVG = 'http://www.w3.org/2000/svg';
const COL = 230;
const ROW = 120;
const W = 170;
const H = 62;
const PAD = 30;

const n = (id: string, label: string, sub: string, kind: Kind, col: number, row: number): Node => ({
  id,
  label,
  sub,
  kind,
  at: [col, row],
});

export const diagrams: Record<string, Diagram> = {
  'business-verification': {
    nodes: [
      n('company', 'company', 'client', 'client', 0, 0),
      n('compliance', 'Compliance', 'backoffice', 'client', 0, 2),
      n('web', 'Nuxt', 'frontend', 'edge', 1, 1),
      n('api', 'NestJS API', 'api', 'service', 2, 1),
      n('score', 'Trust Score', 'scoring', 'service', 3, 0),
      n('s3', 'AWS S3', 'documents', 'data', 3, 1),
      n('aml', 'AML lists', 'riskLists', 'external', 3, 2),
    ],
    edges: [
      { from: 'company', to: 'web', label: 'onboarding' },
      { from: 'compliance', to: 'web', label: 'review' },
      { from: 'web', to: 'api', label: 'REST', both: true },
      { from: 'api', to: 'score' },
      { from: 'api', to: 's3', label: 'upload' },
      { from: 'api', to: 'aml', label: 'screening', dashed: true },
    ],
  },
  'agro-assistant': {
    nodes: [
      n('farmer', 'farmer', 'client', 'client', 0, 1),
      n('web', 'Nuxt', 'frontend', 'edge', 1, 1),
      n('api', 'NestJS API', 'api', 'service', 2, 1),
      n('rag', 'File Search', 'rag', 'data', 3, 0),
      n('gemini', 'Gemini', 'llm', 'external', 3, 1),
      n('vision', 'Gemini Vision', 'vision', 'external', 3, 2),
    ],
    edges: [
      { from: 'farmer', to: 'web', label: 'askPhoto' },
      { from: 'web', to: 'api', both: true },
      { from: 'api', to: 'rag', label: 'retrieve' },
      { from: 'api', to: 'gemini', label: 'prompt', both: true },
      { from: 'api', to: 'vision', label: 'image', dashed: true },
    ],
  },
  elections: {
    nodes: [
      n('scan', 'scans', 'documents', 'client', 0, 0),
      n('public', 'citizens', 'client', 'client', 0, 2),
      n('textract', 'AWS Textract', 'ocr', 'external', 1, 0),
      n('api', 'NestJS API', 'api', 'service', 2, 1),
      n('pdf', 'PDF', 'resolutions', 'data', 3, 0),
      n('db', 'Database', 'results', 'data', 3, 1),
      n('map', 'Nuxt + SVG', 'liveMap', 'realtime', 1, 2),
    ],
    edges: [
      { from: 'scan', to: 'textract', label: 'OCR' },
      { from: 'textract', to: 'api', label: 'data' },
      { from: 'api', to: 'pdf', label: 'generate' },
      { from: 'api', to: 'db', both: true },
      { from: 'api', to: 'map', label: 'live', dashed: true },
      { from: 'public', to: 'map' },
    ],
  },
  onelessonperday: {
    nodes: [
      n('adopter', 'adopter', 'client', 'client', 0, 0),
      n('shelter', 'shelter', 'backoffice', 'client', 0, 2),
      n('web', 'Web app', 'frontend', 'edge', 1, 1),
      n('api', 'API', 'api', 'service', 2, 1),
      n('db', 'Database', 'data', 'data', 3, 1),
      n('geo', 'mapCo', 'geo', 'data', 3, 0),
      n('alerts', 'alerts', 'scheduler', 'realtime', 3, 2),
    ],
    edges: [
      { from: 'adopter', to: 'web', label: 'search' },
      { from: 'shelter', to: 'web', label: 'manage' },
      { from: 'web', to: 'api', both: true },
      { from: 'api', to: 'db', both: true },
      { from: 'api', to: 'geo' },
      { from: 'api', to: 'alerts', dashed: true },
    ],
  },
  'hospital-audit': {
    nodes: [
      n('excel', 'Excel', 'import', 'external', 0, 0),
      n('auditor', 'auditors', 'client', 'client', 0, 1),
      n('admin', 'Admin', 'backoffice', 'client', 0, 2),
      n('web', 'Nuxt', 'frontend', 'edge', 1, 1),
      n('api', 'Node.js API', 'api', 'service', 2, 1),
      n('rules', 'antifraud', 'rules', 'service', 2, 0),
      n('db', 'MySQL', 'data', 'data', 3, 1),
    ],
    edges: [
      { from: 'excel', to: 'rules', label: 'bulk load' },
      { from: 'auditor', to: 'web', label: 'fourSteps' },
      { from: 'admin', to: 'web', label: 'assign' },
      { from: 'web', to: 'api', label: 'REST', both: true },
      { from: 'rules', to: 'api' },
      { from: 'api', to: 'db', both: true },
    ],
  },
  'party-network': {
    nodes: [
      n('leaders', 'leaders', 'client', 'client', 0, 1),
      n('web', 'Nuxt', 'frontend', 'edge', 1, 1),
      n('api', 'NestJS API', 'api', 'service', 2, 0),
      n('ws', 'WebSockets', 'realtime', 'realtime', 2, 2),
      n('acl', 'permissions', 'tree', 'service', 3, 0),
      n('db', 'MySQL', 'data', 'data', 3, 1),
    ],
    edges: [
      { from: 'leaders', to: 'web' },
      { from: 'web', to: 'api', label: 'REST', both: true },
      { from: 'web', to: 'ws', label: 'chat', both: true },
      { from: 'api', to: 'acl' },
      { from: 'api', to: 'db', both: true },
      { from: 'ws', to: 'db', dashed: true },
    ],
  },
  intranet: {
    nodes: [
      n('staff', 'staff', 'client', 'client', 0, 0),
      n('hr', 'hr', 'backoffice', 'client', 0, 2),
      n('web', 'React', 'frontend', 'edge', 1, 1),
      n('gql', 'GraphQL', 'gateway', 'service', 2, 1),
      n('laravel', 'Laravel', 'api', 'service', 3, 0),
      n('node', 'Node.js', 'realtime', 'realtime', 3, 2),
      n('mysql', 'MySQL', 'transactions', 'data', 4, 0),
      n('mongo', 'MongoDB', 'activity', 'data', 4, 2),
    ],
    edges: [
      { from: 'staff', to: 'web', label: 'clockIn' },
      { from: 'hr', to: 'web', label: 'reports' },
      { from: 'web', to: 'gql', both: true },
      { from: 'gql', to: 'laravel' },
      { from: 'gql', to: 'node' },
      { from: 'laravel', to: 'mysql', both: true },
      { from: 'node', to: 'mongo', both: true },
      { from: 'node', to: 'web', label: 'sockets', dashed: true },
    ],
  },
  'cafeteria-system': {
    nodes: [
      n('customer', 'customer', 'client', 'client', 0, 0),
      n('pos', 'posKitchen', 'backoffice', 'client', 0, 2),
      n('web', 'React', 'frontend', 'edge', 1, 1),
      n('api', 'Node.js API', 'api', 'service', 2, 1),
      n('io', 'Socket.IO', 'realtime', 'realtime', 2, 2),
      n('stripe', 'Stripe', 'payments', 'external', 3, 0),
      n('db', 'MongoDB', 'inventory', 'data', 3, 1),
    ],
    edges: [
      { from: 'customer', to: 'web', label: 'order' },
      { from: 'pos', to: 'web' },
      { from: 'web', to: 'api', both: true },
      { from: 'api', to: 'stripe', label: 'checkout' },
      { from: 'api', to: 'db', label: 'recipes', both: true },
      { from: 'api', to: 'io' },
      { from: 'io', to: 'web', label: 'status', dashed: true },
    ],
  },
  portfolio: {
    nodes: [
      n('src', 'HTML · SCSS · TS', 'source', 'client', 0, 1),
      n('vite', 'Vite', 'build', 'service', 1, 1),
      n('seo', 'SEO plugin', 'seo', 'service', 1, 0),
      n('gh', 'GitHub Pages', 'hosting', 'edge', 2, 1),
      n('browser', 'browser', 'client', 'client', 3, 1),
      n('barba', 'Barba + GSAP', 'motion', 'realtime', 3, 2),
      n('i18n', 'i18n', 'locales', 'data', 3, 0),
    ],
    edges: [
      { from: 'src', to: 'vite' },
      { from: 'seo', to: 'vite', label: 'meta' },
      { from: 'vite', to: 'gh', label: 'deploy' },
      { from: 'gh', to: 'browser', label: 'static' },
      { from: 'browser', to: 'barba', dashed: true },
      { from: 'browser', to: 'i18n', dashed: true },
    ],
  },
};

const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
};

// Text that is an i18n key under projects.arch gets translated and re-translated on language change.
function setText(node: SVGTextElement, text: string) {
  const key = `projects.arch.${text}`;
  const value = t(key);
  if (value) node.setAttribute("data-i18n", key);
  node.textContent = value ?? text;
}

const center = (node: Node) => ({ x: PAD + node.at[0] * COL + W / 2, y: PAD + node.at[1] * ROW + H / 2 });

// Exits/enters through the facing sides; horizontal neighbours use a smooth S-curve, vertical ones go straight.
function route(a: Node, b: Node) {
  const p = center(a);
  const q = center(b);
  if (a.at[0] === b.at[0]) {
    const dir = Math.sign(q.y - p.y);
    return `M${p.x},${p.y + (dir * H) / 2} L${q.x},${q.y - (dir * H) / 2}`;
  }
  const dir = Math.sign(q.x - p.x);
  const x1 = p.x + (dir * W) / 2;
  const x2 = q.x - (dir * W) / 2;
  const mid = (x1 + x2) / 2;
  return `M${x1},${p.y} C${mid},${p.y} ${mid},${q.y} ${x2},${q.y}`;
}

export function initArchitecture(container: HTMLElement, motion: boolean) {
  const host = container.querySelector<HTMLElement>('[data-arch]');
  const diagram = host && diagrams[host.dataset.arch!];
  if (!host || !diagram || host.querySelector('svg')) return;

  const byId = new Map(diagram.nodes.map((node) => [node.id, node]));
  const cols = Math.max(...diagram.nodes.map((node) => node.at[0])) + 1;
  const rows = Math.max(...diagram.nodes.map((node) => node.at[1])) + 1;
  const width = PAD * 2 + (cols - 1) * COL + W;
  const height = PAD * 2 + (rows - 1) * ROW + H;

  const svg = el('svg', { viewBox: `0 0 ${width} ${height}`, class: 'arch__svg', role: 'img' });
  svg.setAttribute('data-i18n-attr', 'aria-label:projects.labels.architecture');
  svg.setAttribute('aria-label', t('projects.labels.architecture') ?? 'Architecture');

  const defs = el('defs');
  const marker = el('marker', { id: 'arch-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' });
  marker.append(el('path', { d: 'M0,0 L10,5 L0,10 z', class: 'arch__arrow' }));
  defs.append(marker);
  svg.append(defs);

  const edgesG = el('g', { class: 'arch__edges' });
  const packetsG = el('g', { class: 'arch__packets' });
  const nodesG = el('g', { class: 'arch__nodes' });

  diagram.edges.forEach((edge, i) => {
    const a = byId.get(edge.from)!;
    const b = byId.get(edge.to)!;
    const d = route(a, b);
    const id = `arch-edge-${i}`;
    const g = el('g', { class: `arch__edge${edge.dashed ? ' arch__edge--dashed' : ''}`, 'data-from': a.id, 'data-to': b.id });
    const path = el('path', { id, d, class: 'arch__line', 'marker-end': 'url(#arch-arrow)' });
    if (edge.both) path.setAttribute('marker-start', 'url(#arch-arrow)');
    g.append(path);
    if (edge.label) {
      const p = center(a);
      const q = center(b);
      const label = el('text', { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 8, class: 'arch__edge-label', 'text-anchor': 'middle' });
      setText(label, edge.label);
      g.append(label);
    }
    edgesG.append(g);

    // Packets ride the path with native SMIL motion; reverse trip too for bidirectional links.
    if (motion) {
      const trips = edge.both ? ['0;1', '1;0'] : ['0;1'];
      trips.forEach((points, k) => {
        const dot = el('circle', { r: 3.5, class: 'arch__packet', 'data-edge': i });
        const anim = el('animateMotion', {
          dur: `${2.4 + (i % 3) * 0.5}s`,
          begin: `${(i * 0.37 + k * 1.2).toFixed(2)}s`,
          repeatCount: 'indefinite',
          keyPoints: points,
          keyTimes: '0;1',
          calcMode: 'linear',
        });
        const mpath = el('mpath');
        mpath.setAttribute('href', `#${id}`);
        anim.append(mpath);
        dot.append(anim);
        packetsG.append(dot);
      });
    }
  });

  diagram.nodes.forEach((node) => {
    const x = PAD + node.at[0] * COL;
    const y = PAD + node.at[1] * ROW;
    const g = el('g', { class: `arch__node arch__node--${node.kind}`, 'data-id': node.id, tabindex: 0 });
    g.append(el('rect', { x, y, width: W, height: H, rx: 12, class: 'arch__box' }));
    g.append(el('circle', { cx: x + 16, cy: y + 18, r: 4, class: 'arch__dot' }));
    const label = el('text', { x: x + 28, y: y + 23, class: 'arch__label' });
    setText(label, node.label);
    const sub = el('text', { x: x + 16, y: y + 46, class: 'arch__sub' });
    setText(sub, node.sub);
    g.append(label, sub);
    nodesG.append(g);
  });

  svg.append(edgesG, packetsG, nodesG);
  host.append(svg);

  // Focus a node: its links light up, the rest dim.
  const edgeEls = Array.from(edgesG.children) as SVGGElement[];
  const focus = (id: string | null) => {
    host.classList.toggle('is-focused', !!id);
    edgeEls.forEach((g) => g.classList.toggle('is-active', !!id && (g.dataset.from === id || g.dataset.to === id)));
    nodesG.querySelectorAll<SVGGElement>('.arch__node').forEach((g) => {
      const linked = edgeEls.some((e) => e.classList.contains('is-active') && (e.dataset.from === g.dataset.id || e.dataset.to === g.dataset.id));
      g.classList.toggle('is-active', g.dataset.id === id || linked);
    });
  };
  nodesG.querySelectorAll<SVGGElement>('.arch__node').forEach((g) => {
    g.addEventListener('pointerenter', () => focus(g.dataset.id!));
    g.addEventListener('focus', () => focus(g.dataset.id!));
    g.addEventListener('pointerleave', () => focus(null));
    g.addEventListener('blur', () => focus(null));
  });

  if (!motion) return;

  // Entrance: nodes pop in column by column, then links draw left to right, then packets start flowing.
  const nodeEls = gsap.utils.toArray<SVGGElement>(nodesG.children);
  const lines = edgeEls.map((g) => g.querySelector('path')!);
  lines.forEach((line) => {
    const len = line.getTotalLength();
    gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
  });
  gsap.set(packetsG, { autoAlpha: 0 });
  gsap
    .timeline({ scrollTrigger: { trigger: host, start: 'top 75%' } })
    .from(nodeEls, {
      autoAlpha: 0,
      y: 16,
      scale: 0.9,
      transformOrigin: '50% 50%',
      duration: 0.6,
      ease: 'back.out(1.6)',
      stagger: (i) => byId.get(nodeEls[i].dataset.id!)!.at[0] * 0.15 + i * 0.03,
    })
    .to(lines, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut', stagger: 0.08 }, '-=0.3')
    .add(() => lines.forEach((line) => line.removeAttribute('style')))
    .from(edgesG.querySelectorAll('.arch__edge-label'), { autoAlpha: 0, duration: 0.4, stagger: 0.04 }, '<')
    .to(packetsG, { autoAlpha: 1, duration: 0.5 });
}

import {
  siAngular,
  siClaude,
  siClickup,
  siDocker,
  siGit,
  siGithubactions,
  siGooglegemini,
  siGraphql,
  siJavascript,
  siJira,
  siLangchain,
  siLanggraph,
  siLaravel,
  siMariadb,
  siModelcontextprotocol,
  siMongodb,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siNuxt,
  siOpencv,
  siPhp,
  siPostgresql,
  siReact,
  siTypescript,
  siVuedotjs,
} from 'simple-icons';
import type { Tech } from './stack';

// Case studies have their own page under /projects/<slug>/.
export type CaseStudySlug =
  | 'business-verification'
  | 'agro-assistant'
  | 'elections'
  | 'onelessonperday'
  | 'hospital-audit'
  | 'party-network'
  | 'intranet'
  | 'cafeteria-system'
  | 'portfolio';

// Everything a skill can point to: case studies, versions of one, and work without a page of its own.
export type ProjectSlug =
  | CaseStudySlug
  | 'onelessonperday-v1'
  | 'onelessonperday-v2'
  | 'crms'
  | 'cafeteria-system'
  | 'cafeteria-lite'
  | 'intranet'
  | 'portfolio'
  | 'freelance';

// Page a chip links to; null renders a plain label. Typed as a Record so a new slug can't ship without a decision.
export const projectPage: Record<ProjectSlug, CaseStudySlug | null> = {
  'business-verification': 'business-verification',
  'agro-assistant': 'agro-assistant',
  elections: 'elections',
  onelessonperday: 'onelessonperday',
  'hospital-audit': 'hospital-audit',
  'party-network': 'party-network',
  'onelessonperday-v1': 'onelessonperday',
  'onelessonperday-v2': 'onelessonperday',
  crms: null,
  'cafeteria-system': 'cafeteria-system',
  'cafeteria-lite': null,
  intranet: 'intranet',
  portfolio: 'portfolio',
  freelance: null,
};

// `key` points to skills.items.<key> for names that change with the language.
export type Skill = Tech & { key?: string; detail?: string; projects?: ProjectSlug[] };
export type SkillCategory = { id: string; skills: Skill[] };

// Shared groupings: the stack is declared per skill, but these sets repeat across several of them.
const caseStudies: ProjectSlug[] = ['business-verification', 'agro-assistant', 'elections', 'onelessonperday'];
const nuxtProjects: ProjectSlug[] = ['business-verification', 'agro-assistant', 'elections', 'onelessonperday-v1', 'hospital-audit', 'party-network'];
const socketProjects: ProjectSlug[] = ['business-verification', 'elections', 'intranet', 'party-network', 'cafeteria-system'];
const apiProjects: ProjectSlug[] = [...caseStudies, 'cafeteria-system', 'cafeteria-lite', 'intranet'];
// MySQL backs every project that had no database of its own yet; SQL follows from it.
const mysqlProjects: ProjectSlug[] = ['business-verification', 'hospital-audit', 'party-network', 'crms', 'cafeteria-system', 'cafeteria-lite', 'intranet'];
// Served behind NGINX: everything except the static portfolio.
const nginxProjects: ProjectSlug[] = [...caseStudies, 'hospital-audit', 'party-network', 'crms', 'cafeteria-system', 'cafeteria-lite', 'intranet'];

export const categories: SkillCategory[] = [
  {
    id: 'languages',
    skills: [
      { label: 'TypeScript', icon: siTypescript, projects: ['business-verification', 'onelessonperday', 'intranet', 'portfolio'] },
      { label: 'JavaScript', icon: siJavascript, projects: ['portfolio'] },
      { label: 'PHP', icon: siPhp, projects: ['cafeteria-system', 'intranet'] },
      { label: 'SQL', short: 'sql', projects: ['elections', 'onelessonperday', ...mysqlProjects] },
    ],
  },
  {
    id: 'frontend',
    skills: [
      { label: 'Nuxt', icon: siNuxt, projects: nuxtProjects },
      { label: 'Vue', icon: siVuedotjs, projects: nuxtProjects },
      { label: 'React', icon: siReact, projects: ['crms', 'cafeteria-system', 'intranet'] },
      { label: 'Next.js', icon: siNextdotjs, projects: ['cafeteria-lite'] },
      { label: 'Angular', icon: siAngular, detail: 'Signals', projects: ['onelessonperday-v2'] },
    ],
  },
  {
    id: 'backend',
    skills: [
      { label: 'NestJS', icon: siNestjs, projects: [...caseStudies, 'party-network'] },
      { label: 'Node.js', icon: siNodedotjs, projects: [...socketProjects, 'hospital-audit'] },
      { label: 'Laravel', icon: siLaravel, projects: ['cafeteria-system', 'intranet'] },
      { label: 'REST APIs', key: 'rest', short: 'rest', projects: apiProjects },
      { label: 'GraphQL', icon: siGraphql, projects: ['intranet'] },
      { label: 'WebSockets', short: 'ws', projects: socketProjects },
      { label: 'Payment gateways', key: 'payments', short: 'pay', detail: 'Bold · Avalpay · PayPal', projects: ['freelance'] },
    ],
  },
  {
    id: 'cloud',
    skills: [
      { label: 'AWS', short: 'aws', detail: 'EC2 · RDS · S3 · Textract', projects: ['business-verification', 'elections'] },
      { label: 'Docker', icon: siDocker, projects: ['elections', 'onelessonperday-v2'] },
      { label: 'Docker Compose', icon: siDocker },
      { label: 'NGINX', icon: siNginx, projects: nginxProjects },
      { label: 'GitHub Actions', icon: siGithubactions, projects: ['freelance'] },
    ],
  },
  {
    id: 'ai',
    skills: [
      { label: 'Gemini API', icon: siGooglegemini, projects: ['agro-assistant', 'freelance'] },
      { label: 'RAG', short: 'rag', detail: 'Gemini File Search', projects: ['agro-assistant'] },
      { label: 'Computer vision', key: 'vision', short: 'cv', projects: ['agro-assistant'] },
      { label: 'OpenCV', icon: siOpencv, projects: ['freelance'] },
      { label: 'AWS Textract', short: 'ocr', detail: 'OCR', projects: ['elections'] },
      { label: 'OpenAI API', short: 'oai', projects: ['freelance'] },
      { label: 'LangChain', icon: siLangchain },
      { label: 'LangGraph', icon: siLanggraph },
      { label: 'Claude', icon: siClaude },
      { label: 'MCP', icon: siModelcontextprotocol },
    ],
  },
  {
    id: 'databases',
    skills: [
      { label: 'PostgreSQL', icon: siPostgresql, projects: ['elections', 'onelessonperday'] },
      { label: 'MongoDB', icon: siMongodb, projects: ['agro-assistant', 'onelessonperday', 'intranet', 'cafeteria-system'] },
      { label: 'MySQL', icon: siMysql, projects: mysqlProjects },
      { label: 'MariaDB', icon: siMariadb },
    ],
  },
  {
    id: 'tools',
    skills: [
      { label: 'Git', icon: siGit },
      { label: 'Scrum', short: 'scrum' },
      { label: 'Jira', icon: siJira },
      { label: 'ClickUp', icon: siClickup },
    ],
  },
];

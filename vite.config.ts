import { defineConfig } from 'vite';
import { seo } from './seo.config';

export default defineConfig({
  plugins: [seo()],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        about: 'about/index.html',
        skills: 'skills/index.html',
        projects: 'projects/index.html',
        'project-business-verification': 'projects/business-verification/index.html',
        'project-agro-assistant': 'projects/agro-assistant/index.html',
        'project-elections': 'projects/elections/index.html',
        'project-onelessonperday': 'projects/onelessonperday/index.html',
        'project-hospital-audit': 'projects/hospital-audit/index.html',
        'project-party-network': 'projects/party-network/index.html',
        'project-intranet': 'projects/intranet/index.html',
        'project-cafeteria-system': 'projects/cafeteria-system/index.html',
        'project-portfolio': 'projects/portfolio/index.html',
        notfound: '404.html',
      },
    },
  },
});

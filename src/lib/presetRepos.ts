export interface FeaturedRepo {
  owner: string;
  repo: string;
  name: string;
  description: string;
  stars: string;
  language: string;
  category: 'Frontend' | 'Backend' | 'Framework' | 'UI & Icons' | 'Utilities';
  tags: string[];
}

export const FEATURED_REPOS: FeaturedRepo[] = [
  {
    owner: 'expressjs',
    repo: 'express',
    name: 'Express.js',
    description: 'Fast, unopinionated, minimalist web framework for Node.js',
    stars: '65k+',
    language: 'JavaScript',
    category: 'Backend',
    tags: ['Node.js', 'HTTP', 'Middleware', 'REST'],
  },
  {
    owner: 'tailwindlabs',
    repo: 'tailwindcss',
    name: 'Tailwind CSS',
    description: 'A utility-first CSS framework for rapid UI development',
    stars: '84k+',
    language: 'TypeScript',
    category: 'UI & Icons',
    tags: ['CSS', 'Utility-First', 'Vite', 'PostCSS'],
  },
  {
    owner: 'honojs',
    repo: 'hono',
    name: 'Hono',
    description: 'Fast, Lightweight, Web-standard web framework for Cloudflare, Deno, Bun, and Node.js',
    stars: '20k+',
    language: 'TypeScript',
    category: 'Backend',
    tags: ['Edge', 'Routing', 'Typesafe', 'Zero-dependency'],
  },
  {
    owner: 'lucide-icons',
    repo: 'lucide',
    name: 'Lucide Icons',
    description: 'Beautiful & consistent icon toolkit made by the community',
    stars: '15k+',
    language: 'TypeScript',
    category: 'UI & Icons',
    tags: ['SVG', 'React', 'Design System'],
  },
  {
    owner: 'palmerhq',
    repo: 'formik',
    name: 'Formik',
    description: 'Build forms in React, without the tears',
    stars: '33k+',
    language: 'TypeScript',
    category: 'Frontend',
    tags: ['React', 'Forms', 'Validation'],
  },
  {
    owner: 'facebook',
    repo: 'react',
    name: 'React',
    description: 'The library for web and native user interfaces',
    stars: '230k+',
    language: 'JavaScript',
    category: 'Framework',
    tags: ['Virtual DOM', 'JSX', 'Hooks', 'Components'],
  },
];

/**
 * Dynamic Sitemap Generator Script
 * Automatically generates sitemap.xml based on route configuration
 * Run with: npx ts-node scripts/generate-sitemap.ts
 */

const BASE_URL = 'https://focusdrivencompliance.com';

interface SitemapEntry {
  url: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

interface RouteConfig {
  path: string;
  changefreq: SitemapEntry['changefreq'];
  priority: number;
  category: 'high' | 'core' | 'tools' | 'legal' | 'auth' | 'dynamic';
}

// Centralized route configuration - add new routes here and sitemap auto-updates
export const routeConfigs: RouteConfig[] = [
  // High priority - main pages
  { path: '/', changefreq: 'weekly', priority: 1.0, category: 'high' },
  { path: '/snapshot', changefreq: 'monthly', priority: 0.9, category: 'high' },
  { path: '/about', changefreq: 'monthly', priority: 0.8, category: 'high' },
  { path: '/pricing', changefreq: 'monthly', priority: 0.8, category: 'high' },
  { path: '/consultation', changefreq: 'monthly', priority: 0.8, category: 'high' },
  
  // Core features - high engagement
  { path: '/site-prep', changefreq: 'weekly', priority: 0.8, category: 'core' },
  { path: '/game-plan', changefreq: 'weekly', priority: 0.8, category: 'core' },
  { path: '/training', changefreq: 'weekly', priority: 0.7, category: 'core' },
  { path: '/calendar', changefreq: 'weekly', priority: 0.7, category: 'core' },
  { path: '/leader-clarity', changefreq: 'weekly', priority: 0.7, category: 'core' },
  { path: '/journal', changefreq: 'weekly', priority: 0.7, category: 'core' },
  { path: '/certifications', changefreq: 'weekly', priority: 0.7, category: 'core' },
  { path: '/teams', changefreq: 'weekly', priority: 0.6, category: 'core' },
  { path: '/decisions', changefreq: 'weekly', priority: 0.6, category: 'core' },
  { path: '/logs', changefreq: 'weekly', priority: 0.6, category: 'core' },
  { path: '/analytics', changefreq: 'weekly', priority: 0.6, category: 'core' },
  { path: '/report', changefreq: 'weekly', priority: 0.6, category: 'core' },
  
  // Resources & Tools
  { path: '/resources', changefreq: 'weekly', priority: 0.7, category: 'tools' },
  { path: '/dodd-changes', changefreq: 'daily', priority: 0.7, category: 'tools' },
  { path: '/scale-effect-blueprint', changefreq: 'monthly', priority: 0.6, category: 'tools' },
  { path: '/start-agency', changefreq: 'monthly', priority: 0.6, category: 'tools' },
  { path: '/user-guide', changefreq: 'monthly', priority: 0.6, category: 'tools' },
  { path: '/demo-training', changefreq: 'monthly', priority: 0.6, category: 'tools' },
  { path: '/evaluate', changefreq: 'monthly', priority: 0.6, category: 'tools' },
  { path: '/saved-ideas', changefreq: 'weekly', priority: 0.5, category: 'tools' },
  { path: '/poc-helper', changefreq: 'monthly', priority: 0.6, category: 'tools' },
  { path: '/documents', changefreq: 'weekly', priority: 0.5, category: 'tools' },
  { path: '/mindset', changefreq: 'monthly', priority: 0.5, category: 'tools' },
  { path: '/mindset/worksheet', changefreq: 'monthly', priority: 0.5, category: 'tools' },
  { path: '/videos', changefreq: 'weekly', priority: 0.5, category: 'tools' },
  { path: '/onboarding', changefreq: 'monthly', priority: 0.5, category: 'tools' },
  
  // Legal pages
  { path: '/terms', changefreq: 'yearly', priority: 0.3, category: 'legal' },
  { path: '/privacy', changefreq: 'yearly', priority: 0.3, category: 'legal' },
  { path: '/disclaimer', changefreq: 'yearly', priority: 0.3, category: 'legal' },
  
  // Auth/Install (lower priority)
  { path: '/auth', changefreq: 'monthly', priority: 0.4, category: 'auth' },
  { path: '/install', changefreq: 'monthly', priority: 0.4, category: 'auth' },
  { path: '/get-started', changefreq: 'monthly', priority: 0.5, category: 'auth' },
];

// Dynamic content routes (e.g., case studies)
export const dynamicRoutes = {
  caseStudies: [
    'turning-chaos-into-confidence',
    'scaling-without-sacrifice',
    'from-struggling-to-stellar',
  ],
};

function generateDynamicRoutes(): RouteConfig[] {
  return dynamicRoutes.caseStudies.map(id => ({
    path: `/case-study/${id}`,
    changefreq: 'monthly' as const,
    priority: 0.6,
    category: 'dynamic' as const,
  }));
}

export function getAllRoutes(): RouteConfig[] {
  return [...routeConfigs, ...generateDynamicRoutes()];
}

export function generateSitemapXML(): string {
  const today = new Date().toISOString().split('T')[0];
  const allRoutes = getAllRoutes();
  
  const urlEntries = allRoutes.map(route => {
    return `  <url>
    <loc>${BASE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urlEntries}
</urlset>`;
}

// Generate robots.txt dynamically
export function generateRobotsTxt(): string {
  return `# Robots.txt for Compliance Compass App
# ${BASE_URL}

User-agent: Googlebot
Allow: /
Crawl-delay: 1

User-agent: Bingbot
Allow: /
Crawl-delay: 1

User-agent: Twitterbot
Allow: /

User-agent: facebookexternalhit
Allow: /

User-agent: LinkedInBot
Allow: /

User-agent: *
Allow: /
Crawl-delay: 2

# Sitemap location
Sitemap: ${BASE_URL}/sitemap.xml

# Disallow admin and auth pages from indexing
Disallow: /admin
Disallow: /admin/*
Disallow: /api/*

# Allow important pages
${routeConfigs.filter(r => r.category === 'high').map(r => `Allow: ${r.path}`).join('\n')}
`;
}

// Generate sitemap and output
const sitemap = generateSitemapXML();
console.log(sitemap);

export { generateSitemapXML as default };

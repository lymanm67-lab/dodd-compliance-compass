/**
 * Sitemap Generator Script
 * Generates sitemap.xml for SEO crawling
 * Run with: npx ts-node scripts/generate-sitemap.ts
 */

const BASE_URL = 'https://focusdrivencompliance.com';

interface SitemapEntry {
  url: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

// Define all public routes
const publicRoutes: SitemapEntry[] = [
  // High priority - main pages
  { url: '/', changefreq: 'weekly', priority: 1.0 },
  { url: '/snapshot', changefreq: 'monthly', priority: 0.9 },
  { url: '/about', changefreq: 'monthly', priority: 0.8 },
  { url: '/pricing', changefreq: 'monthly', priority: 0.8 },
  { url: '/consultation', changefreq: 'monthly', priority: 0.8 },
  
  // Features - high engagement
  { url: '/site-prep', changefreq: 'weekly', priority: 0.8 },
  { url: '/game-plan', changefreq: 'weekly', priority: 0.8 },
  { url: '/training', changefreq: 'weekly', priority: 0.7 },
  { url: '/calendar', changefreq: 'weekly', priority: 0.7 },
  { url: '/leader-clarity', changefreq: 'weekly', priority: 0.7 },
  { url: '/journal', changefreq: 'weekly', priority: 0.7 },
  { url: '/certifications', changefreq: 'weekly', priority: 0.7 },
  
  // Resources
  { url: '/resources', changefreq: 'weekly', priority: 0.7 },
  { url: '/dodd-changes', changefreq: 'daily', priority: 0.7 },
  { url: '/scale-effect-blueprint', changefreq: 'monthly', priority: 0.6 },
  { url: '/start-agency', changefreq: 'monthly', priority: 0.6 },
  { url: '/user-guide', changefreq: 'monthly', priority: 0.6 },
  { url: '/demo-training', changefreq: 'monthly', priority: 0.6 },
  
  // Tools
  { url: '/evaluate', changefreq: 'monthly', priority: 0.6 },
  { url: '/poc-helper', changefreq: 'monthly', priority: 0.6 },
  { url: '/documents', changefreq: 'weekly', priority: 0.5 },
  { url: '/mindset', changefreq: 'monthly', priority: 0.5 },
  
  // Legal pages
  { url: '/terms', changefreq: 'yearly', priority: 0.3 },
  { url: '/privacy', changefreq: 'yearly', priority: 0.3 },
  { url: '/disclaimer', changefreq: 'yearly', priority: 0.3 },
  
  // Auth/Install (lower priority)
  { url: '/auth', changefreq: 'monthly', priority: 0.4 },
  { url: '/install', changefreq: 'monthly', priority: 0.4 },
  { url: '/get-started', changefreq: 'monthly', priority: 0.5 },
];

// Case studies (dynamic content)
const caseStudyIds = [
  'turning-chaos-into-confidence',
  'scaling-without-sacrifice', 
  'from-struggling-to-stellar',
];

const caseStudyRoutes: SitemapEntry[] = caseStudyIds.map(id => ({
  url: `/case-study/${id}`,
  changefreq: 'monthly',
  priority: 0.6,
}));

function generateSitemapXML(): string {
  const today = new Date().toISOString().split('T')[0];
  const allRoutes = [...publicRoutes, ...caseStudyRoutes];
  
  const urlEntries = allRoutes.map(route => {
    const lastmod = route.lastmod || today;
    return `  <url>
    <loc>${BASE_URL}${route.url}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq || 'monthly'}</changefreq>
    <priority>${route.priority || 0.5}</priority>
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

// Generate and output sitemap
const sitemap = generateSitemapXML();
console.log(sitemap);

// Export for use in build scripts
export { generateSitemapXML, publicRoutes, caseStudyRoutes };

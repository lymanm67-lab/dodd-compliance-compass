/**
 * Dynamic Sitemap Generator Script
 * Automatically generates sitemap index and split sitemaps for better crawling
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
  category: 'main' | 'features' | 'tools' | 'content';
}

// Centralized route configuration - add new routes here and sitemap auto-updates
export const routeConfigs: RouteConfig[] = [
  // Main pages (sitemap-main.xml)
  // Note: '/' serves AuthPage as single entry point (marketing + auth combined)
  { path: '/', changefreq: 'weekly', priority: 1.0, category: 'main' },
  { path: '/snapshot', changefreq: 'monthly', priority: 0.9, category: 'main' },
  { path: '/about', changefreq: 'monthly', priority: 0.8, category: 'main' },
  { path: '/pricing', changefreq: 'monthly', priority: 0.8, category: 'main' },
  { path: '/consultation', changefreq: 'monthly', priority: 0.8, category: 'main' },
  { path: '/dashboard', changefreq: 'weekly', priority: 0.8, category: 'main' },
  { path: '/terms', changefreq: 'yearly', priority: 0.3, category: 'main' },
  { path: '/privacy', changefreq: 'yearly', priority: 0.3, category: 'main' },
  { path: '/disclaimer', changefreq: 'yearly', priority: 0.3, category: 'main' },
  { path: '/install', changefreq: 'monthly', priority: 0.4, category: 'main' },
  { path: '/get-started', changefreq: 'monthly', priority: 0.5, category: 'main' },
  
  // Core features (sitemap-features.xml)
  { path: '/site-prep', changefreq: 'weekly', priority: 0.8, category: 'features' },
  { path: '/game-plan', changefreq: 'weekly', priority: 0.8, category: 'features' },
  { path: '/training', changefreq: 'weekly', priority: 0.7, category: 'features' },
  { path: '/calendar', changefreq: 'weekly', priority: 0.7, category: 'features' },
  { path: '/leader-clarity', changefreq: 'weekly', priority: 0.7, category: 'features' },
  { path: '/journal', changefreq: 'weekly', priority: 0.7, category: 'features' },
  { path: '/certifications', changefreq: 'weekly', priority: 0.7, category: 'features' },
  { path: '/teams', changefreq: 'weekly', priority: 0.6, category: 'features' },
  { path: '/decisions', changefreq: 'weekly', priority: 0.6, category: 'features' },
  { path: '/logs', changefreq: 'weekly', priority: 0.6, category: 'features' },
  { path: '/analytics', changefreq: 'weekly', priority: 0.6, category: 'features' },
  { path: '/report', changefreq: 'weekly', priority: 0.6, category: 'features' },
  
  // Resources & Tools (sitemap-tools.xml)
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
];

// Dynamic content routes (sitemap-content.xml)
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
    category: 'content' as const,
  }));
}

export function getAllRoutes(): RouteConfig[] {
  return [...routeConfigs, ...generateDynamicRoutes()];
}

export function getRoutesByCategory(category: RouteConfig['category']): RouteConfig[] {
  const allRoutes = getAllRoutes();
  return allRoutes.filter(route => route.category === category);
}

function generateUrlEntries(routes: RouteConfig[], today: string): string {
  return routes.map(route => {
    return `  <url>
    <loc>${BASE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`;
  }).join('\n');
}

export function generateSitemapXML(routes: RouteConfig[]): string {
  const today = new Date().toISOString().split('T')[0];
  const urlEntries = generateUrlEntries(routes, today);

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urlEntries}
</urlset>`;
}

export function generateSitemapIndex(): string {
  const today = new Date().toISOString().split('T')[0];
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/sitemap-main.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-features.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-tools.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-content.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`;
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

# Sitemap index location (contains multiple sitemaps)
Sitemap: ${BASE_URL}/sitemap-index.xml

# Individual sitemaps for better crawling
Sitemap: ${BASE_URL}/sitemap-main.xml
Sitemap: ${BASE_URL}/sitemap-features.xml
Sitemap: ${BASE_URL}/sitemap-tools.xml
Sitemap: ${BASE_URL}/sitemap-content.xml

# Legacy sitemap (for backward compatibility)
Sitemap: ${BASE_URL}/sitemap.xml

# Disallow admin and auth-protected pages from indexing
Disallow: /admin
Disallow: /admin/*
Disallow: /api/*
Disallow: /reset-password

# Allow important pages
Allow: /
Allow: /snapshot
Allow: /about
Allow: /pricing
Allow: /consultation
Allow: /resources
Allow: /case-study/*
`;
}

// Output all sitemaps
console.log('=== Sitemap Index ===');
console.log(generateSitemapIndex());

console.log('\n=== Sitemap Main ===');
console.log(generateSitemapXML(getRoutesByCategory('main')));

console.log('\n=== Sitemap Features ===');
console.log(generateSitemapXML(getRoutesByCategory('features')));

console.log('\n=== Sitemap Tools ===');
console.log(generateSitemapXML(getRoutesByCategory('tools')));

console.log('\n=== Sitemap Content ===');
console.log(generateSitemapXML(getRoutesByCategory('content')));

export { generateSitemapXML as default };

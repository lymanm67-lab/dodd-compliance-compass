/**
 * Dynamic Sitemap Generator Script
 * Automatically generates sitemap index and split sitemaps for better crawling
 * Run with: npx ts-node scripts/generate-sitemap.ts
 */

const BASE_URL = 'https://focusosapp.com';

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
  { path: '/', changefreq: 'weekly', priority: 1.0, category: 'main' },
  { path: '/snapshot', changefreq: 'monthly', priority: 0.9, category: 'main' },
  { path: '/about', changefreq: 'monthly', priority: 0.8, category: 'main' },
  { path: '/pricing', changefreq: 'monthly', priority: 0.9, category: 'main' },
  { path: '/consultation', changefreq: 'monthly', priority: 0.9, category: 'main' },
  { path: '/get-started', changefreq: 'monthly', priority: 0.9, category: 'main' },
  { path: '/how-it-works', changefreq: 'monthly', priority: 0.8, category: 'main' },
  { path: '/blog', changefreq: 'weekly', priority: 0.8, category: 'main' },
  { path: '/resources', changefreq: 'weekly', priority: 0.7, category: 'main' },
  { path: '/dodd-changes', changefreq: 'daily', priority: 0.7, category: 'main' },
  { path: '/faq', changefreq: 'monthly', priority: 0.6, category: 'main' },
  { path: '/our-team', changefreq: 'monthly', priority: 0.6, category: 'main' },
  { path: '/user-guide', changefreq: 'monthly', priority: 0.6, category: 'main' },
  { path: '/changelog', changefreq: 'weekly', priority: 0.5, category: 'main' },
  { path: '/roadmap', changefreq: 'monthly', priority: 0.5, category: 'main' },
  { path: '/install', changefreq: 'monthly', priority: 0.5, category: 'main' },
  { path: '/terms', changefreq: 'yearly', priority: 0.3, category: 'main' },
  { path: '/privacy', changefreq: 'yearly', priority: 0.3, category: 'main' },
  { path: '/disclaimer', changefreq: 'yearly', priority: 0.3, category: 'main' },

  // SEO Landing Pages (sitemap-features.xml)
  { path: '/ohio-dodd-audit-checklist', changefreq: 'monthly', priority: 0.95, category: 'features' },
  { path: '/dodd-compliance-software', changefreq: 'monthly', priority: 0.95, category: 'features' },
  { path: '/dsp-wages-ohio', changefreq: 'monthly', priority: 0.95, category: 'features' },
  { path: '/plan-of-correction-template', changefreq: 'monthly', priority: 0.95, category: 'features' },
  { path: '/ohio-dodd-billing-software', changefreq: 'monthly', priority: 0.95, category: 'features' },
  { path: '/ohio-evv-compliance', changefreq: 'monthly', priority: 0.95, category: 'features' },

  // Core Feature Pages
  { path: '/provider-types', changefreq: 'weekly', priority: 0.9, category: 'features' },
  { path: '/industry-analytics', changefreq: 'weekly', priority: 0.9, category: 'features' },
  { path: '/evv', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/billing', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/ehr', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/hr-hub', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/incident-reporting', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/digital-labor', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/waiver-comparison', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/receipt-scanning', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/expenses', changefreq: 'weekly', priority: 0.8, category: 'features' },

  // Enterprise Features (Phase 1-4)
  { path: '/multi-location', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/report-builder', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/scheduling', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/executive-dashboard', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/multi-state', changefreq: 'monthly', priority: 0.8, category: 'features' },
  { path: '/referral-management', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/route-optimization', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/security-compliance', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/offline-management', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/oasis-clinical', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/payroll-integrations', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/api-docs', changefreq: 'monthly', priority: 0.6, category: 'features' },

  // Other Feature Pages
  { path: '/county-board-portal', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/indiana', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/dd-services', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/staffing-tools', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/dodd-forms', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/odh-licensure', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/mco-credentialing', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/odjfs-compliance', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/succession-planning', changefreq: 'monthly', priority: 0.7, category: 'features' },
  { path: '/client-acquisition', changefreq: 'monthly', priority: 0.6, category: 'features' },
  { path: '/email-marketing', changefreq: 'monthly', priority: 0.6, category: 'features' },
  { path: '/leadership', changefreq: 'monthly', priority: 0.6, category: 'features' },
  { path: '/scale-effect-blueprint', changefreq: 'monthly', priority: 0.6, category: 'features' },
  { path: '/start-agency', changefreq: 'monthly', priority: 0.6, category: 'features' },
  { path: '/group-coaching', changefreq: 'monthly', priority: 0.6, category: 'features' },
  { path: '/affiliate', changefreq: 'monthly', priority: 0.6, category: 'features' },
  { path: '/referral-program', changefreq: 'monthly', priority: 0.6, category: 'features' },

  // Resources & Tools (sitemap-tools.xml — kept for generator script compat)
  { path: '/resources/checklist', changefreq: 'monthly', priority: 0.7, category: 'tools' },
  { path: '/resources/workflow-kit', changefreq: 'monthly', priority: 0.7, category: 'tools' },
  { path: '/resources/training', changefreq: 'monthly', priority: 0.7, category: 'tools' },
  { path: '/role', changefreq: 'monthly', priority: 0.7, category: 'tools' },
];

// Dynamic content routes (sitemap-content.xml)
export const dynamicRoutes = {
  caseStudies: [
    'turning-chaos-into-confidence',
    'scaling-without-sacrifice',
    'from-struggling-to-stellar',
  ],
  funnelPages: [
    { path: '/consulting', priority: 0.8 },
    { path: '/netlink', priority: 0.6 },
    { path: '/webinar', priority: 0.6 },
    { path: '/founding25', priority: 0.6 },
    { path: '/beta', priority: 0.5 },
    { path: '/verify', priority: 0.5 },
    { path: '/book-meeting', priority: 0.7 },
    { path: '/coaching-success', priority: 0.6 },
    { path: '/first-30-days', priority: 0.7 },
    { path: '/first-client-roadmap', priority: 0.7 },
  ],
};

function generateDynamicRoutes(): RouteConfig[] {
  const caseStudies = dynamicRoutes.caseStudies.map(id => ({
    path: `/case-study/${id}`,
    changefreq: 'monthly' as const,
    priority: 0.7,
    category: 'content' as const,
  }));

  const funnels = dynamicRoutes.funnelPages.map(f => ({
    path: f.path,
    changefreq: 'monthly' as const,
    priority: f.priority,
    category: 'content' as const,
  }));

  return [...caseStudies, ...funnels];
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
    <loc>${BASE_URL}/sitemap-content.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-blog.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`;
}

// Generate robots.txt dynamically
export function generateRobotsTxt(): string {
  return `# Robots.txt for FocusOS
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
Sitemap: ${BASE_URL}/sitemap-content.xml
Sitemap: ${BASE_URL}/sitemap-blog.xml

# Disallow admin and auth-protected pages from indexing
Disallow: /admin
Disallow: /admin/*
Disallow: /api/*
Disallow: /reset-password
Disallow: /command-center
Disallow: /welcome
Disallow: /profile

# Allow important pages
Allow: /
Allow: /snapshot
Allow: /about
Allow: /pricing
Allow: /consultation
Allow: /resources
Allow: /case-study/*
Allow: /blog/*
`;
}

// Output all sitemaps
console.log('=== Sitemap Index ===');
console.log(generateSitemapIndex());

console.log('\n=== Sitemap Main ===');
console.log(generateSitemapXML(getRoutesByCategory('main')));

console.log('\n=== Sitemap Features ===');
console.log(generateSitemapXML(getRoutesByCategory('features')));

console.log('\n=== Sitemap Content ===');
console.log(generateSitemapXML(getRoutesByCategory('content')));

export { generateSitemapXML as default };

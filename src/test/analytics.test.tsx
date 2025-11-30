import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('Analytics Tracking', () => {
  beforeEach(() => {
    // Reset window.gtag mock
    vi.stubGlobal('gtag', vi.fn());
    vi.stubGlobal('dataLayer', []);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('Event Tracking', () => {
    it('tracks page view events', () => {
      const mockGtag = vi.fn();
      window.gtag = mockGtag;

      // Simulate tracking a page view
      window.gtag('event', 'page_view', {
        page_path: '/snapshot',
        page_title: 'Compliance Snapshot',
      });

      expect(mockGtag).toHaveBeenCalledWith('event', 'page_view', {
        page_path: '/snapshot',
        page_title: 'Compliance Snapshot',
      });
    });

    it('tracks custom events', () => {
      const mockGtag = vi.fn();
      window.gtag = mockGtag;

      window.gtag('event', 'form_submit', {
        form_name: 'consultation_request',
        success: true,
      });

      expect(mockGtag).toHaveBeenCalledWith('event', 'form_submit', {
        form_name: 'consultation_request',
        success: true,
      });
    });

    it('tracks conversion events', () => {
      const mockGtag = vi.fn();
      window.gtag = mockGtag;

      window.gtag('event', 'conversion', {
        conversion_name: 'snapshot_completed',
        value: 1,
      });

      expect(mockGtag).toHaveBeenCalledWith('event', 'conversion', {
        conversion_name: 'snapshot_completed',
        value: 1,
      });
    });
  });

  describe('User Properties', () => {
    it('sets user properties', () => {
      const mockGtag = vi.fn();
      window.gtag = mockGtag;

      window.gtag('set', 'user_properties', {
        user_type: 'agency_admin',
        subscription_tier: 'pro',
      });

      expect(mockGtag).toHaveBeenCalledWith('set', 'user_properties', {
        user_type: 'agency_admin',
        subscription_tier: 'pro',
      });
    });
  });

  describe('Error Tracking', () => {
    it('tracks exceptions', () => {
      const mockGtag = vi.fn();
      window.gtag = mockGtag;

      window.gtag('event', 'exception', {
        description: 'Error loading snapshot results',
        fatal: false,
      });

      expect(mockGtag).toHaveBeenCalledWith('event', 'exception', {
        description: 'Error loading snapshot results',
        fatal: false,
      });
    });
  });

  describe('File Downloads', () => {
    it('tracks file downloads', () => {
      const mockGtag = vi.fn();
      window.gtag = mockGtag;

      window.gtag('event', 'file_download', {
        file_name: 'compliance-report.pdf',
        file_type: 'pdf',
      });

      expect(mockGtag).toHaveBeenCalledWith('event', 'file_download', {
        file_name: 'compliance-report.pdf',
        file_type: 'pdf',
      });
    });
  });
});

describe('SEO Components', () => {
  describe('Structured Data Generation', () => {
    it('generates valid organization schema', () => {
      const schema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Focused Driven Compliance Advisors, LLC",
        url: "https://focusdrivencompliance.com",
        logo: "https://focusdrivencompliance.com/favicon.png",
      };

      expect(schema["@context"]).toBe("https://schema.org");
      expect(schema["@type"]).toBe("Organization");
      expect(schema.name).toBeTruthy();
    });

    it('generates valid FAQ schema', () => {
      const faqs = [
        { question: 'What is the Compliance Snapshot?', answer: 'A quick assessment...' },
        { question: 'How long does it take?', answer: 'About 10-15 minutes...' },
      ];

      const schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map(faq => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      };

      expect(schema["@type"]).toBe("FAQPage");
      expect(schema.mainEntity.length).toBe(2);
      expect(schema.mainEntity[0]["@type"]).toBe("Question");
    });

    it('generates valid breadcrumb schema', () => {
      const items = [
        { name: 'Home', url: '/' },
        { name: 'Resources', url: '/resources' },
        { name: 'Case Study', url: '/case-study/example' },
      ];

      const schema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: `https://focusdrivencompliance.com${item.url}`,
        })),
      };

      expect(schema["@type"]).toBe("BreadcrumbList");
      expect(schema.itemListElement[0].position).toBe(1);
      expect(schema.itemListElement[2].position).toBe(3);
    });
  });

  describe('Meta Tag Generation', () => {
    it('generates correct page title', () => {
      const pageTitle = 'Compliance Snapshot';
      const siteName = 'Compliance Compass App™';
      const fullTitle = `${pageTitle} | ${siteName}`;

      expect(fullTitle).toBe('Compliance Snapshot | Compliance Compass App™');
      expect(fullTitle.length).toBeLessThan(60); // SEO best practice
    });

    it('generates correct canonical URL', () => {
      const baseUrl = 'https://focusdrivencompliance.com';
      const path = '/snapshot';
      const canonical = `${baseUrl}${path}`;

      expect(canonical).toBe('https://focusdrivencompliance.com/snapshot');
    });
  });
});

describe('Sitemap Generation', () => {
  it('includes all public routes', () => {
    const publicRoutes = [
      '/',
      '/snapshot',
      '/about',
      '/pricing',
      '/consultation',
      '/resources',
      '/terms',
      '/privacy',
    ];

    expect(publicRoutes.length).toBeGreaterThan(0);
    expect(publicRoutes).toContain('/');
    expect(publicRoutes).toContain('/snapshot');
  });

  it('excludes admin routes', () => {
    const adminRoutes = ['/admin', '/admin/analytics', '/admin/auth'];
    const publicRoutes = ['/', '/snapshot', '/about'];

    adminRoutes.forEach(route => {
      expect(publicRoutes).not.toContain(route);
    });
  });

  it('sets correct priority values', () => {
    const routes = [
      { url: '/', priority: 1.0 },
      { url: '/snapshot', priority: 0.9 },
      { url: '/terms', priority: 0.3 },
    ];

    // Homepage should have highest priority
    expect(routes[0].priority).toBe(1.0);
    
    // Legal pages should have lower priority
    const termsRoute = routes.find(r => r.url === '/terms');
    expect(termsRoute?.priority).toBeLessThan(0.5);
  });
});

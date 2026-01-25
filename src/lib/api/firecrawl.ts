import { supabase } from '@/integrations/supabase/client';

type FirecrawlResponse = {
  success: boolean;
  error?: string;
  data?: {
    markdown?: string;
    summary?: string;
    html?: string;
    links?: string[];
    metadata?: Record<string, unknown>;
  };
  markdown?: string;
  summary?: string;
};

type ScrapeOptions = {
  formats?: ('markdown' | 'html' | 'rawHtml' | 'links' | 'screenshot' | 'branding' | 'summary')[];
  onlyMainContent?: boolean;
  waitFor?: number;
};

export const firecrawlApi = {
  async scrape(url: string, options?: ScrapeOptions): Promise<FirecrawlResponse> {
    const { data, error } = await supabase.functions.invoke('firecrawl-scrape', {
      body: { url, options },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return data as FirecrawlResponse;
  },

  async scrapeMultiple(urls: string[], options?: ScrapeOptions): Promise<FirecrawlResponse> {
    const { data, error } = await supabase.functions.invoke('firecrawl-scrape-multiple', {
      body: { urls, options },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return data as FirecrawlResponse;
  }
};

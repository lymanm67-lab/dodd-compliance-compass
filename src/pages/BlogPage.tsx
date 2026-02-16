import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Calendar, Tag, Loader2, Rss, ArrowRight, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  target_keyword: string | null;
  published_at: string | null;
  created_at: string;
}

// ── Email Signup Component ──
function BlogEmailSignup() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/public-form-submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
          body: JSON.stringify({ form_type: "blog_subscribe", email: email.trim(), source: "blog-signup" }),
        }
      );
      if (!response.ok) throw new Error("Submit failed");
      toast.success("Subscribed! You'll get our latest compliance insights.");
      setEmail("");
    } catch {
      toast.error("Could not subscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Stay Compliant</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Get weekly DODD compliance insights, rule change alerts, and provider tips delivered to your inbox.
        </p>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1"
          />
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "..." : "Subscribe"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ── CTA Banner ──
function ArticleCTA() {
  return (
    <Card className="border-primary/30 bg-gradient-to-r from-primary/10 to-primary/5">
      <CardContent className="p-6 text-center">
        <h3 className="font-bold text-lg mb-2">
          How Audit-Ready Is Your Agency?
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Take the free Compliance Snapshot and get your personalized readiness score in under 5 minutes.
        </p>
        <Link to="/compliance-snapshot">
          <Button className="gap-2">
            Take the Snapshot <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// ── Related Articles ──
function RelatedArticles({ currentId, currentKeywords }: { currentId: string; currentKeywords: string | null }) {
  const { data: related = [] } = useQuery({
    queryKey: ["related-posts", currentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_drafts")
        .select("id, title, slug, excerpt, published_at, created_at, target_keyword")
        .eq("content_type", "blog")
        .eq("status", "published")
        .neq("id", currentId)
        .order("published_at", { ascending: false })
        .limit(3);
      if (error) throw error;
      return data as BlogPost[];
    },
  });

  if (related.length === 0) return null;

  return (
    <div className="mt-12">
      <h3 className="text-lg font-bold mb-4">Related Articles</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {related.map((post) => (
          <Link key={post.id} to={`/blog/${post.slug}`}>
            <Card className="h-full hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <h4 className="font-semibold text-sm mb-2 line-clamp-2 hover:text-primary transition-colors">
                  {post.title}
                </h4>
                {post.excerpt && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{post.excerpt}</p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(post.published_at || post.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ── Blog List ──
function BlogList() {
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["published-blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_drafts")
        .select("*")
        .eq("content_type", "blog")
        .eq("status", "published")
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data as BlogPost[];
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <PageSEOConfig page="blog" />

      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-3">FocusOS Blog</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Expert insights on Ohio DODD compliance, provider operations, and industry best practices.
        </p>
        <a
          href={`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/blog-feed?format=rss`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 mt-3 text-sm text-primary hover:underline"
        >
          <Rss className="h-3.5 w-3.5" /> RSS Feed
        </a>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : posts.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">Articles coming soon. Stay tuned!</p>
            </Card>
          ) : (
            <div className="space-y-6">
              {posts.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <h2 className="text-xl font-semibold mb-2 hover:text-primary transition-colors">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="text-muted-foreground mb-3">{post.excerpt}</p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(post.published_at || post.created_at).toLocaleDateString()}
                        </span>
                        {post.target_keyword && (
                          <span className="flex items-center gap-1">
                            <Tag className="h-3.5 w-3.5" />
                            {post.target_keyword}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <BlogEmailSignup />
          <ArticleCTA />
        </div>
      </div>
    </div>
  );
}

// ── Blog Article ──
function BlogArticle() {
  const { slug } = useParams<{ slug: string }>();

  const { data: post, isLoading } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_drafts")
        .select("*")
        .eq("slug", slug)
        .eq("content_type", "blog")
        .eq("status", "published")
        .single();
      if (error) throw error;
      return data as BlogPost;
    },
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">Article not found</h1>
        <Link to="/blog">
          <Button variant="outline">← Back to blog</Button>
        </Link>
      </div>
    );
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.meta_description || post.excerpt || "",
    datePublished: post.published_at || post.created_at,
    publisher: {
      "@type": "Organization",
      name: "FocusOS",
      url: "https://focusosapp.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://focusosapp.com/blog/${post.slug}`,
    },
  };

  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <SEOHead
        title={`${post.title} | FocusOS Blog`}
        description={post.meta_description || post.excerpt || ""}
        keywords={post.meta_keywords || ""}
        url={`/blog/${post.slug}`}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <Link to="/blog">
        <Button variant="ghost" size="sm" className="mb-6 gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to blog
        </Button>
      </Link>

      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{post.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(post.published_at || post.created_at).toLocaleDateString()}
          </span>
          {post.target_keyword && (
            <Badge variant="outline" className="text-xs">
              {post.target_keyword}
            </Badge>
          )}
        </div>
      </header>

      <div className="prose prose-lg max-w-none dark:prose-invert">
        {post.content.split("\n").map((paragraph, i) => {
          if (paragraph.startsWith("## ")) {
            return <h2 key={i}>{paragraph.replace("## ", "")}</h2>;
          }
          if (paragraph.startsWith("### ")) {
            return <h3 key={i}>{paragraph.replace("### ", "")}</h3>;
          }
          if (paragraph.startsWith("- ")) {
            return <li key={i}>{paragraph.replace("- ", "")}</li>;
          }
          if (paragraph.trim()) {
            return <p key={i}>{paragraph}</p>;
          }
          return null;
        })}
      </div>

      {/* Mid-article CTA */}
      <div className="my-10">
        <ArticleCTA />
      </div>

      {/* Email signup */}
      <div className="my-10">
        <BlogEmailSignup />
      </div>

      {/* Related Articles */}
      <RelatedArticles currentId={post.id} currentKeywords={post.meta_keywords} />
    </article>
  );
}

export default function BlogPage() {
  const { slug } = useParams<{ slug: string }>();
  return slug ? <BlogArticle /> : <BlogList />;
}

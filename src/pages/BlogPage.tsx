import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Tag, Loader2 } from "lucide-react";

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
      </div>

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
  );
}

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
      url: "https://focusdrivencompliance.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://focusdrivencompliance.com/blog/${post.slug}`,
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
    </article>
  );
}

export default function BlogPage() {
  const { slug } = useParams<{ slug: string }>();
  return slug ? <BlogArticle /> : <BlogList />;
}

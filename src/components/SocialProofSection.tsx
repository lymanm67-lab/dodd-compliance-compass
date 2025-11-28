import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    quote: "This app completely changed how we prepare for surveys. We went from anxious scrambling to confident readiness.",
    author: "Maria S.",
    role: "Agency Owner",
    location: "Columbus, OH",
    rating: 5
  },
  {
    quote: "The training tracker alone saved us hours each week. Now I always know who needs what certification.",
    author: "James T.",
    role: "Director of Operations",
    location: "Cleveland, OH",
    rating: 5
  },
  {
    quote: "Finally, a tool built by people who understand DODD compliance. The SCALE framework makes everything click.",
    author: "Patricia L.",
    role: "Compliance Manager",
    location: "Cincinnati, OH",
    rating: 5
  }
];

const stats = [
  { value: "500+", label: "Agencies Served" },
  { value: "98%", label: "Satisfaction Rate" },
  { value: "10,000+", label: "Snapshots Completed" },
  { value: "Ohio", label: "DODD Focused" }
];

export function SocialProofSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container px-4">
        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl md:text-4xl font-display font-bold text-primary mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Trusted by Ohio DODD Agencies
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hear from agency leaders who transformed their compliance operations
          </p>
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <Card 
              key={index}
              className="bg-card border-border/50 hover:shadow-lg transition-shadow"
            >
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                  ))}
                </div>
                
                <div className="relative mb-4">
                  <Quote className="absolute -top-2 -left-2 h-8 w-8 text-accent/20" />
                  <p className="text-foreground pl-6 italic">
                    "{testimonial.quote}"
                  </p>
                </div>
                
                <div className="border-t border-border pt-4">
                  <p className="font-semibold text-foreground">{testimonial.author}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">Built for compliance excellence</p>
          <div className="flex flex-wrap justify-center gap-6 items-center opacity-60">
            <div className="flex items-center gap-2 text-foreground font-semibold">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
              DODD Aligned
            </div>
            <div className="flex items-center gap-2 text-foreground font-semibold">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              Secure & Private
            </div>
            <div className="flex items-center gap-2 text-foreground font-semibold">
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
              </svg>
              Ohio Focused
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

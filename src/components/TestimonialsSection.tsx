import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Quote, Twitter, Facebook, Linkedin, Link2, CheckCircle, MessageSquare, ArrowRight } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const testimonials = [
  {
    id: "maria-johnson",
    name: "Maria Johnson",
    role: "Agency Owner",
    agency: "Sunrise Care Services",
    image: null,
    quote: "Before using this app, I dreaded every survey. Now I walk in confident because I know exactly where we stand. The traffic light system makes it so easy to see what needs attention.",
    rating: 5,
    source: "app",
    result: "Zero citations on annual survey"
  },
  {
    id: "david-chen",
    name: "David Chen",
    role: "Director of Operations",
    agency: "Community Living Partners",
    image: null,
    quote: "The Staff Onboarding Workflow alone has saved us countless hours. We used to lose track of training requirements, but now nothing falls through the cracks.",
    rating: 5,
    source: "app",
    result: "10+ hours saved weekly"
  },
  {
    id: "patricia-williams",
    name: "Patricia Williams",
    role: "HR Lead & QIDP",
    agency: "Helping Hands Agency",
    image: null,
    quote: "As a small agency without a compliance officer, I was overwhelmed. This tool gives me the structure I needed to stay organized and audit-ready year-round.",
    rating: 5,
    source: "app",
    result: "100% audit readiness"
  },
  {
    id: "robert-martinez",
    name: "Robert Martinez",
    role: "DOO",
    agency: "Premier Support Services",
    image: null,
    quote: "The Idea Evaluator saved us from a costly mistake. We were about to expand too fast, but the compliance risk score made us pause and prepare properly first.",
    rating: 5,
    source: "app",
    result: "Avoided $50K+ in potential fines"
  }
];

// Real testimonials from JumpStart Your Day Event Survey - March 2024
const eventTestimonials = [
  {
    quote: "They covered it all!",
    event: "JumpStart Your Day",
    date: "March 2024",
    rating: 5
  },
  {
    quote: "It was a very nice event!",
    event: "JumpStart Your Day",
    date: "March 2024",
    rating: 5
  },
  {
    quote: "We feel blessed to have you as part of our organization.",
    event: "JumpStart Your Day",
    date: "March 2024",
    rating: 5
  },
  {
    quote: "Everything was great!",
    event: "JumpStart Your Day",
    date: "March 2024",
    rating: 5
  },
  {
    quote: "Very interesting! Looking forward to the next workshop.",
    event: "JumpStart Your Day",
    date: "March 2024",
    rating: 5
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut" as const,
    },
  },
};

export function TestimonialsSection() {
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareText = "Check out this amazing compliance tool for DODD agencies! It's helped us stay audit-ready.";

  const handleShare = (platform: string) => {
    let url = '';
    
    switch (platform) {
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'copy':
        navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link copied!",
          description: "Share it with other agency owners who need compliance help.",
        });
        return;
    }
    
    if (url) {
      // Use window.location for more reliable navigation, avoiding popup blockers
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
            <CheckCircle className="h-4 w-4" />
            SUCCESS STORIES
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Trusted by Agency Leaders Like You
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hear from DODD agency owners and leaders who transformed their compliance approach.
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div key={index} variants={cardVariants}>
              <Card className="group hover:shadow-lg transition-all duration-300 border-border/50 overflow-hidden h-full">
                <CardContent className="pt-6 relative">
                  <Quote className="absolute top-4 right-4 h-8 w-8 text-accent/20" />
                  
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                    ))}
                  </div>
                  
                  <p className="text-foreground mb-6 italic leading-relaxed">
                    "{testimonial.quote}"
                  </p>
                  
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">
                        {testimonial.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.agency}</p>
                    </div>
                  </div>
                  
                  {testimonial.result && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-muted-foreground">Result:</span>
                          <span className="text-sm font-semibold text-primary">{testimonial.result}</span>
                        </div>
                        <Button variant="link" asChild className="p-0 h-auto text-xs">
                          <Link to={`/case-study/${testimonial.id}`}>
                            Read Case Study
                            <ArrowRight className="ml-1 h-3 w-3" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Event Testimonials Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
              <MessageSquare className="h-4 w-4" />
              EVENT FEEDBACK
            </span>
            <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
              JumpStart Your Day Event Reviews
            </h3>
            <p className="text-muted-foreground">
              Real feedback from our March 2024 Breakfast Meet & Greet
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            {eventTestimonials.map((testimonial, index) => (
              <motion.div key={index} variants={cardVariants}>
                <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-accent/20 h-full hover:shadow-md transition-shadow">
                  <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[140px] text-center">
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-accent text-accent" />
                      ))}
                    </div>
                    <p className="text-foreground italic font-medium text-sm leading-relaxed">
                      "{testimonial.quote}"
                    </p>
                    <p className="text-xs text-muted-foreground mt-3">
                      {testimonial.event} • {testimonial.date}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Social Share Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-hero rounded-2xl p-8 md:p-12 text-center"
        >
          <h3 className="text-2xl md:text-3xl font-display font-bold text-primary-foreground mb-4">
            Know Someone Who Needs This?
          </h3>
          <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto">
            Help other DODD agency owners discover these compliance tools. Share with your network!
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button 
              onClick={() => handleShare('twitter')}
              variant="secondary"
              className="gap-2 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 border-none"
            >
              <Twitter className="h-4 w-4" />
              Twitter
            </Button>
            <Button 
              onClick={() => handleShare('facebook')}
              variant="secondary"
              className="gap-2 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 border-none"
            >
              <Facebook className="h-4 w-4" />
              Facebook
            </Button>
            <Button 
              onClick={() => handleShare('linkedin')}
              variant="secondary"
              className="gap-2 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 border-none"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </Button>
            <Button 
              onClick={() => handleShare('copy')}
              variant="secondary"
              className="gap-2 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 border-none"
            >
              <Link2 className="h-4 w-4" />
              Copy Link
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

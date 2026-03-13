import { Card, CardContent } from "@/components/ui/card";
import { 
  HandHeart, 
  Award, 
  Heart, 
  Eye, 
  Sparkles 
} from "lucide-react";

const values = [
  {
    letter: "S",
    title: "Stewardship",
    description: "We handle every agency, client, and resource with care, treating trust as a sacred responsibility.",
    icon: HandHeart,
  },
  {
    letter: "E",
    title: "Excellence",
    description: "We commit to the highest standards in policy design, training, and compliance support.",
    icon: Award,
  },
  {
    letter: "R",
    title: "Respect",
    description: "We honor the dignity, diversity, and potential of every person and organization we serve.",
    icon: Heart,
  },
  {
    letter: "V",
    title: "Vision",
    description: "We see beyond audits and checklists to build lasting systems that improve lives and strengthen communities.",
    icon: Eye,
  },
  {
    letter: "E",
    title: "Empowerment",
    description: "We equip leaders and staff with the confidence, clarity, and tools to create lasting compliance and compassionate care.",
    icon: Sparkles,
  },
];

export function CoreValuesSection() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4">
        <div className="text-center mb-12">
          <span className="inline-block text-accent font-semibold text-sm uppercase tracking-wider mb-2">
            Our Core Values
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            We <span className="text-accent">SERVE™</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            At Focused Driven Compliance, everything begins with service. We lead with compassion, 
            integrity, and purpose, empowering provider agencies to deliver quality care that honors 
            every individual they support.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-6xl mx-auto">
          {values.map((value, index) => (
            <Card 
              key={index}
              className="group relative overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 opacity-0 animate-fade-up border-t-4 border-t-accent"
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: "forwards" }}
            >
              <CardContent className="pt-6 text-center">
                <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-accent group-hover:scale-110 transition-all duration-300">
                  <value.icon className="w-7 h-7 text-accent group-hover:text-accent-foreground transition-colors" />
                </div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="text-3xl font-display font-bold text-accent">
                    {value.letter}
                  </span>
                  <span className="text-lg font-semibold text-foreground">
                    {value.title}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-10">
          <p className="text-lg font-medium text-foreground italic">
            &ldquo;We don&apos;t just manage compliance... We <span className="text-accent font-bold">SERVE™</span> through it.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}

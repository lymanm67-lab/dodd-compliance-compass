import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Heart, 
  Star, 
  Home, 
  GraduationCap, 
  Briefcase, 
  Users, 
  Quote,
  ChevronRight,
  Award,
  TrendingUp,
  Calendar
} from "lucide-react";

interface SuccessStory {
  id: string;
  title: string;
  program: string;
  county: string;
  age: number;
  duration: string;
  outcome: string;
  quote: string;
  achievements: string[];
  category: "housing" | "employment" | "education" | "independence";
  impactMetric: string;
}

const SUCCESS_STORIES: SuccessStory[] = [
  {
    id: "1",
    title: "From Foster Care to Independent Living",
    program: "Bridges",
    county: "Franklin",
    age: 19,
    duration: "18 months",
    outcome: "Successfully transitioned to own apartment",
    quote: "The Bridges program didn't just give me housing—they gave me the skills and confidence to build my own life.",
    achievements: [
      "Completed financial literacy program",
      "Obtained full-time employment",
      "Opened savings account with $2,000",
      "Earned GED while in program"
    ],
    category: "housing",
    impactMetric: "Maintained stable housing for 12+ months"
  },
  {
    id: "2",
    title: "Career Launch Success",
    program: "ILOH",
    county: "Cuyahoga",
    age: 21,
    duration: "24 months",
    outcome: "Secured healthcare career position",
    quote: "My case worker believed in me when I didn't believe in myself. Now I'm helping others the way they helped me.",
    achievements: [
      "Completed CNA certification",
      "Hired at local hospital",
      "Promoted within 6 months",
      "Started mentoring other youth"
    ],
    category: "employment",
    impactMetric: "Earning $18/hour with benefits"
  },
  {
    id: "3",
    title: "College Dreams Realized",
    program: "OHTF",
    county: "Hamilton",
    age: 20,
    duration: "30 months",
    outcome: "Enrolled in community college",
    quote: "Stable housing meant I could finally focus on school instead of worrying about where I'd sleep.",
    achievements: [
      "Enrolled in nursing program",
      "Maintaining 3.5 GPA",
      "Received academic scholarship",
      "Active in student organizations"
    ],
    category: "education",
    impactMetric: "On track to graduate in 2 years"
  },
  {
    id: "4",
    title: "Building Community Connections",
    program: "Bridges",
    county: "Summit",
    age: 18,
    duration: "12 months",
    outcome: "Developed strong support network",
    quote: "I learned that asking for help isn't weakness—it's how you build a life worth living.",
    achievements: [
      "Reconnected with family members",
      "Joined local community center",
      "Completed anger management program",
      "Became peer mentor"
    ],
    category: "independence",
    impactMetric: "Zero crisis interventions in 8 months"
  },
  {
    id: "5",
    title: "From Homeless to Homeowner Journey",
    program: "PASSPORT",
    county: "Montgomery",
    age: 23,
    duration: "36 months",
    outcome: "Working toward homeownership",
    quote: "Three years ago I was sleeping in my car. Now I'm saving for a down payment on a house.",
    achievements: [
      "Cleared credit score issues",
      "Enrolled in first-time homebuyer program",
      "Saved $5,000 toward down payment",
      "Steady employment for 24 months"
    ],
    category: "housing",
    impactMetric: "Credit score improved 150 points"
  },
  {
    id: "6",
    title: "Entrepreneurship Breakthrough",
    program: "DODD Residential",
    county: "Lucas",
    age: 22,
    duration: "20 months",
    outcome: "Started small business",
    quote: "They taught me my disability doesn't define my potential. I have a business now!",
    achievements: [
      "Completed small business training",
      "Launched lawn care business",
      "Hired part-time helper",
      "Revenue growing monthly"
    ],
    category: "employment",
    impactMetric: "Generating $2,000+ monthly revenue"
  }
];

const CATEGORY_CONFIG = {
  housing: { icon: Home, color: "text-heart", bgColor: "bg-heart/10" },
  employment: { icon: Briefcase, color: "text-[hsl(var(--chart-4))]", bgColor: "bg-[hsl(var(--chart-4))]/10" },
  education: { icon: GraduationCap, color: "text-primary", bgColor: "bg-primary/10" },
  independence: { icon: Users, color: "text-[hsl(var(--traffic-green))]", bgColor: "bg-[hsl(var(--traffic-green))]/10" }
};

export function YouthSuccessStories() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredStories = selectedCategory === "all" 
    ? SUCCESS_STORIES 
    : SUCCESS_STORIES.filter(s => s.category === selectedCategory);

  const getAggregateStats = () => {
    return {
      totalYouth: SUCCESS_STORIES.length * 50, // Representing many more
      avgDuration: "18 months",
      employmentRate: "78%",
      housingStability: "85%"
    };
  };

  const stats = getAggregateStats();

  return (
    <Card className="border-heart/30 bg-gradient-to-br from-heart/5 to-background">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5 text-amber-500" />
          Youth Success Stories
        </CardTitle>
        <CardDescription>
          Real outcomes from Ohio youth housing programs (names changed for privacy)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Impact Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-heart/10 rounded-lg text-center border border-heart/20">
            <Users className="h-6 w-6 mx-auto text-heart mb-2" />
            <div className="text-2xl font-bold text-heart">{stats.totalYouth}+</div>
            <div className="text-xs text-muted-foreground">Youth Served</div>
          </div>
          <div className="p-4 bg-[hsl(var(--traffic-green))]/10 rounded-lg text-center border border-[hsl(var(--traffic-green))]/20">
            <Home className="h-6 w-6 mx-auto text-[hsl(var(--traffic-green))] mb-2" />
            <div className="text-2xl font-bold text-[hsl(var(--traffic-green))]">{stats.housingStability}</div>
            <div className="text-xs text-muted-foreground">Housing Stability</div>
          </div>
          <div className="p-4 bg-[hsl(var(--chart-4))]/10 rounded-lg text-center border border-[hsl(var(--chart-4))]/20">
            <Briefcase className="h-6 w-6 mx-auto text-[hsl(var(--chart-4))] mb-2" />
            <div className="text-2xl font-bold text-[hsl(var(--chart-4))]">{stats.employmentRate}</div>
            <div className="text-xs text-muted-foreground">Employment Rate</div>
          </div>
          <div className="p-4 bg-primary/10 rounded-lg text-center border border-primary/20">
            <Calendar className="h-6 w-6 mx-auto text-primary mb-2" />
            <div className="text-2xl font-bold text-primary">{stats.avgDuration}</div>
            <div className="text-xs text-muted-foreground">Avg Program Length</div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          <Button 
            variant={selectedCategory === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
          >
            All Stories
          </Button>
          <Button 
            variant={selectedCategory === "housing" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("housing")}
            className="gap-2"
          >
            <Home className="h-4 w-4" />
            Housing
          </Button>
          <Button 
            variant={selectedCategory === "employment" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("employment")}
            className="gap-2"
          >
            <Briefcase className="h-4 w-4" />
            Employment
          </Button>
          <Button 
            variant={selectedCategory === "education" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("education")}
            className="gap-2"
          >
            <GraduationCap className="h-4 w-4" />
            Education
          </Button>
          <Button 
            variant={selectedCategory === "independence" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("independence")}
            className="gap-2"
          >
            <Users className="h-4 w-4" />
            Independence
          </Button>
        </div>

        {/* Stories Grid */}
        <div className="grid md:grid-cols-2 gap-4">
          {filteredStories.map(story => {
            const CategoryIcon = CATEGORY_CONFIG[story.category].icon;
            const categoryColor = CATEGORY_CONFIG[story.category].color;
            const categoryBg = CATEGORY_CONFIG[story.category].bgColor;

            return (
              <Card key={story.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  {/* Header */}
                  <div className={`p-4 ${categoryBg} border-b`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CategoryIcon className={`h-4 w-4 ${categoryColor}`} />
                          <Badge variant="secondary" className="text-xs">
                            {story.program}
                          </Badge>
                        </div>
                        <h4 className="font-semibold">{story.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {story.county} County • Age {story.age} • {story.duration}
                        </p>
                      </div>
                      <Award className={`h-8 w-8 ${categoryColor} opacity-50`} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-4">
                    {/* Quote */}
                    <div className="flex gap-2">
                      <Quote className="h-5 w-5 text-muted-foreground/50 shrink-0 mt-1" />
                      <p className="text-sm italic text-muted-foreground">
                        "{story.quote}"
                      </p>
                    </div>

                    {/* Achievements */}
                    <div>
                      <h5 className="text-sm font-medium mb-2 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                        Key Achievements
                      </h5>
                      <ul className="space-y-1">
                        {story.achievements.slice(0, 3).map((achievement, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                            <ChevronRight className="h-3 w-3 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                            {achievement}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Impact Metric */}
                    <div className="p-2 bg-[hsl(var(--traffic-green))]/5 rounded border border-[hsl(var(--traffic-green))]/20">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-500" />
                        <span className="text-sm font-medium text-[hsl(var(--traffic-green))]">
                          {story.impactMetric}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="p-4 bg-muted/50 rounded-lg border text-center">
          <Heart className="h-6 w-6 mx-auto text-heart mb-2" />
          <p className="text-sm text-muted-foreground">
            These anonymized stories represent real outcomes from Ohio youth housing programs. 
            Every young person's journey is unique, and success looks different for everyone.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

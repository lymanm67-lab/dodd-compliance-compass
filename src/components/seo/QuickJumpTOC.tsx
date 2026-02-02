import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, List } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TOCSection {
  id: string;
  label: string;
}

interface QuickJumpTOCProps {
  sections: TOCSection[];
  title?: string;
}

export function QuickJumpTOC({ sections, title = "Quick Jump" }: QuickJumpTOCProps) {
  const [activeSection, setActiveSection] = useState<string>("");
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150;
      
      for (let i = sections.length - 1; i >= 0; i--) {
        const element = document.getElementById(sections[i].id);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSection(sections[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100;
      const elementPosition = element.offsetTop - offset;
      window.scrollTo({ top: elementPosition, behavior: "smooth" });
    }
  };

  return (
    <nav className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 sticky top-24 z-40">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex items-center justify-between w-full text-left mb-2 md:cursor-default"
        aria-expanded={!isCollapsed}
      >
        <div className="flex items-center gap-2">
          <List className="h-4 w-4 text-primary" />
          <span className="font-semibold text-sm">{title}</span>
        </div>
        <span className="md:hidden">
          {isCollapsed ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          )}
        </span>
      </button>
      
      <ul className={cn(
        "space-y-1 overflow-hidden transition-all duration-200",
        isCollapsed ? "max-h-0 md:max-h-none" : "max-h-[500px]"
      )}>
        {sections.map((section) => (
          <li key={section.id}>
            <button
              onClick={() => scrollToSection(section.id)}
              className={cn(
                "w-full text-left text-sm py-1.5 px-2 rounded transition-colors hover:bg-muted",
                activeSection === section.id
                  ? "text-primary bg-primary/10 font-medium"
                  : "text-muted-foreground"
              )}
            >
              {section.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

interface FAQ {
  question: string;
  answer: string;
}

interface FAQSectionWithToggleProps {
  faqs: FAQ[];
  title?: string;
  initialCount?: number;
}

export function FAQSectionWithToggle({ 
  faqs, 
  title = "Frequently Asked Questions",
  initialCount = 5 
}: FAQSectionWithToggleProps) {
  const [showAll, setShowAll] = useState(false);
  
  const displayedFaqs = showAll ? faqs : faqs.slice(0, initialCount);
  const hasMore = faqs.length > initialCount;

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {displayedFaqs.map((faq, index) => (
            <AccordionItem key={index} value={`faq-${index}`}>
              <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        
        {hasMore && (
          <div className="flex justify-center mt-4">
            <Button
              variant="outline"
              onClick={() => setShowAll(!showAll)}
              className="gap-2"
            >
              <ChevronDown className={`w-4 h-4 transition-transform ${showAll ? 'rotate-180' : ''}`} />
              {showAll ? "Show Less" : `See ${faqs.length - initialCount} More Questions`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

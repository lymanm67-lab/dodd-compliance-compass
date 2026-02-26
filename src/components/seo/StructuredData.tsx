import { Helmet } from "react-helmet-async";

const BASE_URL = "https://focusosapp.com";

// FAQ Schema for rich snippets
export function FAQSchema({
  faqs,
}: {
  faqs: Array<{ question: string; answer: string }>;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// BreadcrumbList Schema for navigation
export function BreadcrumbSchema({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${BASE_URL}${item.url}`,
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// SoftwareApplication Schema for the app itself
export function SoftwareApplicationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "FDC Compliance Hub",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "50",
    },
    description: "Ohio DODD and HCBS compliance management software for DD and home health agencies",
    url: BASE_URL,
    author: {
      "@type": "Organization",
      name: "Focused Driven Compliance Advisors, LLC",
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// Organization Schema
export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Focused Driven Compliance Advisors, LLC",
    url: BASE_URL,
    logo: `${BASE_URL}/favicon.png`,
    description: "Expert Ohio DODD and HCBS compliance consulting services",
    address: {
      "@type": "PostalAddress",
      addressRegion: "OH",
      addressCountry: "US",
    },
    sameAs: [
      "https://twitter.com/FocusDrivenComp",
    ],
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// LocalBusiness Schema for better local SEO
export function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${BASE_URL}/#localbusiness`,
    name: "Focused Driven Compliance Advisors, LLC",
    description: "Expert Ohio DODD and HCBS compliance consulting services helping DD and home health agencies achieve audit-ready status.",
    url: BASE_URL,
    logo: `${BASE_URL}/favicon.png`,
    image: `${BASE_URL}/og-image.png`,
    telephone: "",
    email: "info@focusosapp.com",
    address: {
      "@type": "PostalAddress",
      addressRegion: "OH",
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      addressRegion: "Ohio",
    },
    priceRange: "$$",
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "17:00",
    },
    sameAs: [
      "https://twitter.com/FocusDrivenComp",
    ],
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// Service Schema for compliance services
export function ServiceSchema({ 
  name, 
  description,
  serviceType = "Compliance Consulting"
}: { 
  name: string; 
  description: string;
  serviceType?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    serviceType,
    provider: {
      "@type": "Organization",
      name: "Focused Driven Compliance Advisors, LLC",
      url: BASE_URL,
    },
    areaServed: {
      "@type": "State",
      name: "Ohio",
    },
    audience: {
      "@type": "Audience",
      audienceType: "Ohio HCBS Providers",
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// HowTo Schema for step-by-step guides
export function HowToSchema({ 
  name, 
  description, 
  steps,
  totalTime,
}: { 
  name: string; 
  description: string;
  steps: Array<{ name: string; text: string; image?: string }>;
  totalTime?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    totalTime,
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      image: step.image,
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// Product Schema for software/tools
export function ProductSchema({
  name,
  description,
  price = "0",
  priceCurrency = "USD",
  rating = "4.8",
  reviewCount = "50",
}: {
  name: string;
  description: string;
  price?: string;
  priceCurrency?: string;
  rating?: string;
  reviewCount?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: "https://focusosapp.com/og-image.png",
    brand: {
      "@type": "Brand",
      name: "FocusOS",
    },
    offers: {
      "@type": "Offer",
      price,
      priceCurrency,
      availability: "https://schema.org/InStock",
      url: "https://focusosapp.com/pricing",
      seller: {
        "@type": "Organization",
        name: "Focused Driven Compliance Advisors, LLC",
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: rating,
      reviewCount,
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// Course Schema for training content
export function CourseSchema({
  name,
  description,
  provider = "Focused Driven Compliance Advisors, LLC",
}: {
  name: string;
  description: string;
  provider?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    provider: {
      "@type": "Organization",
      name: provider,
      url: BASE_URL,
    },
    educationalCredentialAwarded: "Certificate of Completion",
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: "PT1H",
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// Event Schema for webinars/consultations
export function EventSchema({
  name,
  description,
  startDate,
  endDate,
  location = "Online",
  eventType = "BusinessEvent",
}: {
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  location?: string;
  eventType?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": eventType,
    name,
    description,
    startDate,
    endDate: endDate || startDate,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "VirtualLocation",
      url: BASE_URL,
    },
    organizer: {
      "@type": "Organization",
      name: "Focused Driven Compliance Advisors, LLC",
      url: BASE_URL,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${BASE_URL}/consultation`,
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// VideoObject Schema for training videos
export function VideoSchema({
  name,
  description,
  thumbnailUrl,
  uploadDate,
  duration,
  contentUrl,
}: {
  name: string;
  description: string;
  thumbnailUrl?: string;
  uploadDate?: string;
  duration?: string;
  contentUrl?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description,
    thumbnailUrl: thumbnailUrl || `${BASE_URL}/og-image.png`,
    uploadDate: uploadDate || new Date().toISOString(),
    duration: duration || "PT5M",
    contentUrl,
    publisher: {
      "@type": "Organization",
      name: "Focused Driven Compliance Advisors, LLC",
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/favicon.png`,
      },
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

// Review Schema for testimonials
export function ReviewSchema({
  itemReviewed,
  reviewRating,
  author,
  reviewBody,
  datePublished,
}: {
  itemReviewed: string;
  reviewRating: number;
  author: string;
  reviewBody: string;
  datePublished?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: {
      "@type": "SoftwareApplication",
      name: itemReviewed,
    },
    reviewRating: {
      "@type": "Rating",
      ratingValue: reviewRating,
      bestRating: 5,
    },
    author: {
      "@type": "Person",
      name: author,
    },
    reviewBody,
    datePublished: datePublished || new Date().toISOString(),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

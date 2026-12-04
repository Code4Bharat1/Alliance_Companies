export type AccentKey = "orange" | "blue" | "green" | "navy";

export interface StatementSegment {
  text: string;
  highlight?: boolean;
  accent?: AccentKey;
}

export interface StatementLine {
  segments: StatementSegment[];
}

export interface JourneyItem {
  id: string;
  year: string;
  milestone: string;
  caption: string;
  quote: string;
  emphasis?: readonly string[];
  image: string;
  alt: string;
  speed: number;
  size: "sm" | "md" | "lg";
  column: "left" | "center" | "right";
  offsetTop: string;
  grayscaleReveal: boolean;
}

export interface CompanyItem {
  id: string;
  number: string;
  name: string;
  taglinePrefix: string;
  taglineAccent: string;
  description: string;
  services: string[];
  image: string;
  alt: string;
  url: string;
  accentVar: string;
  tintVar: string;
  accentHex: string;
}

export const siteContent = {
  meta: {
    title: "Alliance Group of Companies — Since 2011",
    description:
      "Building enduring ecosystems across education, career acceleration, student empowerment, and institutional growth since 2011.",
  },
  brand: {
    name: "Alliance Group of Companies",
    shortName: "Alliance",
    since: "Since 2011",
    logoAlt: "Alliance Group of Companies — Since 2011 logo",
  },
  nav: {
    ctaLabel: "Our Companies",
    menuLabel: "Menu",
    closeLabel: "Close",
    menuLinks: [
      { label: "Home", href: "#hero" },
      { label: "Our Mission", href: "#statement" },
      { label: "Our Journey", href: "#journey" },
      { label: "Our Companies", href: "#companies" },
    ],
    companiesHeading: "The Ecosystem",
  },
  hero: {
    ariaLabel: "Alliance Group of Companies introduction",
    scrollHint: "Scroll to explore",
    marqueeRow1: [
      "Building futures since 2011",
      "Shaping tomorrow's leaders",
      "Purpose-driven education",
      "Global academic pathways",
    ],
    marqueeRow2: [
      "ALLIANCE GROUP OF COMPANIES",
      "FOUR VENTURES ONE VISION",
      "INNOVATION IN LEARNING",
      "EMPOWERING AMBITION",
    ],
  },
  statement: {
    badge: "Since 2011",
    lines: [
      {
        segments: [{ text: "We believe great institutions" }],
      },
      {
        segments: [
          { text: "are built on " },
          { text: "curiosity,", highlight: true, accent: "orange" },
        ],
      },
      {
        segments: [
          { text: "guided by " },
          { text: "mentorship,", highlight: true, accent: "blue" },
        ],
      },
      {
        segments: [{ text: "and sustained by ecosystems" }],
      },
      {
        segments: [
          { text: "that turn " },
          { text: "potential", highlight: true, accent: "green" },
          { text: " into" },
        ],
      },
      {
        segments: [{ text: "lasting impact." }],
      },
    ] satisfies StatementLine[],
    subcopy:
      "From a single advisory desk in 2011 to a four-company ecosystem connecting campuses, technologists, and learners across borders.",
  },
  journey: {
    eyebrow: "Our Journey",
    title: "Fourteen years of momentum",
    subtitle:
      "Milestones that shaped Alliance Group and launched four dedicated ventures across education, industry partnerships, and student growth.",
    items: [
      {
        id: "founding-2011",
        year: "2011",
        milestone: "Where it began",
        caption: "2011 — Where it began",
        quote: "Every enduring network starts with a single committed conversation.",
        image:
          "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
        alt: "Bright modern workspace where Alliance Group began its advisory operations",
        speed: -0.14,
        size: "lg",
        column: "left",
        offsetTop: "0rem",
        grayscaleReveal: true,
      },
      {
        id: "first-cohort-2013",
        year: "2013",
        milestone: "First campus partnerships",
        caption: "2013 — First campus partnerships",
        quote: "Bridging classroom theory with real industry standards.",
        image:
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
        alt: "University students collaborating around laptops on campus",
        speed: 0.16,
        size: "sm",
        column: "right",
        offsetTop: "4rem",
        grayscaleReveal: false,
      },
      {
        id: "nexcore-institute-2015",
        year: "2015",
        milestone: "Launch of Nexcore Institute",
        caption: "2015 — Launch of Nexcore Institute",
        quote: "Hands-on technical mastery designed for the modern workforce.",
        emphasis: ["technical", "mastery"],
        image:
          "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1100&q=80",
        alt: "Mentor guiding students through a practical technology workshop",
        speed: -0.1,
        size: "md",
        column: "center",
        offsetTop: "1rem",
        grayscaleReveal: true,
      },
      {
        id: "tech-labs-2017",
        year: "2017",
        milestone: "Applied technology labs",
        caption: "2017 — Applied technology labs",
        quote: "Learning accelerates when students build with real tools.",
        image:
          "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1100&q=80",
        alt: "Team working together at workstations with digital tools",
        speed: 0.12,
        size: "md",
        column: "left",
        offsetTop: "2rem",
        grayscaleReveal: false,
      },
      {
        id: "nexcore-alliance-2019",
        year: "2019",
        milestone: "Nexcore Alliance formed",
        caption: "2019 — Nexcore Alliance formed",
        quote: "Aligning academic institutions with global enterprise needs.",
        image:
          "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
        alt: "Leadership and strategy team reviewing institutional growth plans",
        speed: -0.18,
        size: "lg",
        column: "right",
        offsetTop: "0rem",
        grayscaleReveal: true,
      },
      {
        id: "student-alliance-2021",
        year: "2021",
        milestone: "Student Alliance goes nationwide",
        caption: "2021 — Student Alliance goes nationwide",
        quote: "Opening transparent admissions and career pathways for every learner.",
        image:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80",
        alt: "Graduating students celebrating academic milestones on campus",
        speed: 0.14,
        size: "sm",
        column: "center",
        offsetTop: "3rem",
        grayscaleReveal: false,
      },
      {
        id: "digital-campuses-2022",
        year: "2022",
        milestone: "Digital-first campus operations",
        caption: "2022 — Digital-first campus operations",
        quote: "Connecting mentors, educators, and learners across continents.",
        image:
          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1100&q=80",
        alt: "Scenic university campus courtyard with historic and modern buildings",
        speed: -0.12,
        size: "md",
        column: "left",
        offsetTop: "1rem",
        grayscaleReveal: true,
      },
      {
        id: "edumomentum-2024",
        year: "2024",
        milestone: "EduMomentum unveiled",
        caption: "2024 — EduMomentum unveiled",
        quote: "Empowering universities to scale enrolments with data and clarity.",
        image:
          "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1100&q=80",
        alt: "Education strategists presenting institutional growth frameworks",
        speed: 0.15,
        size: "lg",
        column: "right",
        offsetTop: "2rem",
        grayscaleReveal: false,
      },
      {
        id: "alliance-future-2026",
        year: "Today",
        milestone: "Four ventures, one shared standard",
        caption: "Today — Four ventures, one shared standard",
        quote: "Continuing the craft of turning ambition into measurable outcomes.",
        image:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1100&q=80",
        alt: "Collaborative seminar room filled with educators and learners",
        speed: -0.09,
        size: "md",
        column: "center",
        offsetTop: "0rem",
        grayscaleReveal: true,
      },
    ] satisfies JourneyItem[],
  },
  companiesSection: {
    eyebrow: "Our Companies",
    title: "Four specialised ventures",
    subtitle:
      "Each Alliance Group company operates with deep domain focus while sharing one commitment to student and institutional success.",
    visitLabel: "Visit website",
    servicesLabel: "Core Focus",
    totalLabel: "04",
  },
  companies: [
    {
      id: "nexcore-institute",
      number: "01",
      name: "Nexcore Institute",
      taglinePrefix: "Industry-aligned technical ",
      taglineAccent: "mastery",
      description:
        "Nexcore Institute prepares emerging professionals through immersive, project-driven education in software engineering, cloud systems, data science, and applied digital craft.",
      services: [
        "Career-ready technical bootcamps & diploma tracks",
        "Live industry capstone labs & code mentorship",
        "Employer-verified skill assessments",
        "Dedicated placement & portfolio coaching",
      ],
      image:
        "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80",
      alt: "Students working on modern engineering and software systems at Nexcore Institute",
      url: "https://nexcoreinstitute.org",
      accentVar: "var(--color-orange)",
      tintVar: "var(--color-orange-tint)",
      accentHex: "#F28C28",
    },
    {
      id: "nexcore-alliance",
      number: "02",
      name: "Nexcore Alliance",
      taglinePrefix: "Strategic industry & campus ",
      taglineAccent: "partnerships",
      description:
        "Nexcore Alliance connects forward-thinking enterprises with academic ecosystems, co-designing talent pipelines, R&D collaborations, and bespoke corporate upskilling programmes.",
      services: [
        "Enterprise-academia curriculum co-creation",
        "Corporate technology upskilling & workshops",
        "University innovation & incubation cells",
        "Global talent deployment advisory",
      ],
      image:
        "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1400&q=80",
      alt: "Corporate and academic leaders collaborating across a modern conference table",
      url: "https://nexcorealliance.com",
      accentVar: "var(--color-blue)",
      tintVar: "var(--color-blue-tint)",
      accentHex: "#1E6FD9",
    },
    {
      id: "student-alliance",
      number: "03",
      name: "Student Alliance",
      taglinePrefix: "Guided admissions & student ",
      taglineAccent: "empowerment",
      description:
        "Student Alliance stands beside learners and families at every academic crossroads—providing transparent university counselling, scholarship guidance, and community support.",
      services: [
        "1-on-1 domestic & international admissions advisory",
        "Scholarship, merit & financial aid navigation",
        "Career aptitude mapping & stream selection",
        "Peer mentorship & alumni network access",
      ],
      image:
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80",
      alt: "Diverse group of students smiling and studying together on campus",
      url: "https://studentalliance.in",
      accentVar: "var(--color-green)",
      tintVar: "var(--color-green-tint)",
      accentHex: "#3BA55D",
    },
    {
      id: "edumomentum",
      number: "04",
      name: "EduMomentum",
      taglinePrefix: "Accelerating institutional ",
      taglineAccent: "growth",
      description:
        "EduMomentum equips colleges, ed-tech ventures, and training academies with strategic marketing, admissions operations, and analytics that convert awareness into thriving cohorts.",
      services: [
        "Full-funnel institutional enrolment strategy",
        "Brand positioning & digital outreach campaigns",
        "CRM workflow automation & counsellor enablement",
        "Market intelligence & cohort analytics",
      ],
      image:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
      alt: "Analytics dashboard and growth strategy workspace for educational institutions",
      url: "https://edumomentum.com",
      accentVar: "var(--color-navy)",
      tintVar: "var(--color-navy-tint)",
      accentHex: "#0B1F3A",
    },
  ] satisfies CompanyItem[],
  footer: {
    tagline:
      "Uniting education, industry, and student ambition under one trusted roof since 2011.",
    companiesLabel: "Our Companies",
    navLabel: "Navigation",
    copyright: "© Alliance Group of Companies, Since 2011",
  },
} as const;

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
  name: string;
  logo: string;
  taglinePrefix: string;
  taglineAccent: string;
  description: string;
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
      "Milestones that shaped Alliance Group and launched four dedicated ventures across EdTech, software, higher education, and institutional growth.",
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
        quote: "Practical, industry-led degrees built for a tech-driven future.",
        emphasis: ["industry-led", "tech-driven"],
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
        quote: "Custom software, AI and cloud for businesses ready to scale.",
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
        quote: "Bringing smart classrooms and STEM labs to schools across India.",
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
        milestone: "Edu-Momentum unveiled",
        caption: "2024 — Edu-Momentum unveiled",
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
  },
  companies: [
    {
      id: "nexcore-alliance",
      name: "Nexcore Alliance",
      logo: "/logo/nexcore_alliance_cropped.png",
      taglinePrefix: "Custom software built to ",
      taglineAccent: "scale",
      description:
        "Nexcore Alliance is a Mumbai-based IT partner building custom software, SaaS platforms, AI solutions, cloud infrastructure and Odoo ERP for businesses ready to grow digitally.",
      url: "https://nexcorealliance.com",
      accentVar: "var(--color-blue)",
      tintVar: "var(--color-blue-tint)",
      accentHex: "#1E6FD9",
    },
    {
      id: "student-alliance",
      name: "Student Alliance",
      logo: "/logo/student_alliance_cropped.png",
      taglinePrefix: "Powering India's smart ",
      taglineAccent: "classrooms",
      description:
        "Student Alliance has been India's EdTech transformation partner since 2011, equipping schools, colleges and boardrooms with interactive panels, STEM labs and digital infrastructure.",
      url: "https://studentalliancellp.com",
      accentVar: "var(--color-green)",
      tintVar: "var(--color-green-tint)",
      accentHex: "#3BA55D",
    },
    {
      id: "nexcore-institute",
      name: "Nexcore Institute",
      logo: "/logo/nexcore_institute.png",
      taglinePrefix: "Degrees for a tech-driven ",
      taglineAccent: "future",
      description:
        "Nexcore Institute of Technology in Kurla West, Mumbai offers degree programs in AI & Data Science and Multimedia & Animation, built on practical, industry-led learning.",
      url: "https://nexcoreinstitute.org",
      accentVar: "var(--color-orange)",
      tintVar: "var(--color-orange-tint)",
      accentHex: "#F28C28",
    },
    {
      id: "edu-momentum",
      name: "Edu-Momentum",
      logo: "/logo/edumomentum_cropped.png",
      taglinePrefix: "Empowering education through ",
      taglineAccent: "innovation",
      description:
        "Edu-Momentum bridges traditional learning and modern technology through STEM programs, coding and data science courses, and job-oriented training for students and educators.",
      url: "https://www.edumomentum.com",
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

export type AccentKey = "orange" | "blue" | "green" | "navy";

export type EraThemeKey =
  | "student-alliance"
  | "edu-momentum"
  | "nexcore-alliance"
  | "student-alliance-global"
  | "nexcore-institute"
  | "ecosystem";

export interface EraTheme {
  bg: string;
  bgCss: string;
  tintBg: string;
  text: string;
  textCss: string;
  tintText: string;
  accent: string;
  accentCss: string;
  accentText: string;
  accentTextCss: string;
  tintAccent: string;
  secondary: string;
  secondaryCss: string;
  outline: string;
  outlineCss: string;
  tintOutline: string;
  buttonBgCss: string;
  buttonTextCss: string;
  surfaceBgCss: string;
  surfaceTextCss: string;
  dividerCss: string;
}

export interface ChapterBreakSpec {
  image: string;
  alt: string;
  year: string;
  caption: string;
}

export interface EraChapterSpec {
  id: string;
  no: string;
  label: string;
  title: string;
  giantWord: string;
  years: readonly number[];
  theme: EraThemeKey;
  marqueeBadges?: readonly string[];
  break?: ChapterBreakSpec;
}

export interface FootprintState {
  name: string;
  year: number;
}

export type ThemeKey =
  | "group"
  | "student-alliance"
  | "nexcore-alliance"
  | "nexcore-institute"
  | "edumomentum";

export interface CompanyTheme {
  accent: string;
  accentText: string;
  secondary: string;
  ink: string;
  tint: string;
}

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

export interface CompanyFloodConfig {
  bg: string;
  text: string;
  ring: string;
}

export interface CompanyItem {
  id: string;
  themeKey: ThemeKey;
  name: string;
  logo: string;
  startYear: number;
  launchYear?: string;
  taglinePrefix: string;
  taglineAccent: string;
  description: string;
  services: readonly string[];
  image: string;
  alt: string;
  url: string;
  accentVar: string;
  tintVar: string;
  accentHex: string;
  flood: CompanyFloodConfig;
}

export interface ChapterStamp {
  src: string;
  alt: string;
  caption: string;
  borderAccent: AccentKey;
}

export interface TimelineStat {
  value: string;
  label: string;
}

export type TimelineItemType = "intro" | "chapter" | "launch" | "ecosystem";

export type TimelineCompanyKey =
  | "alliance-group"
  | "student-alliance"
  | "edu-momentum"
  | "nexcore-alliance"
  | "nexcore-institute";

export interface TimelineItem {
  year: string;
  yearLabel?: string;
  dateLabel?: string;
  railLabel?: string;
  eraLabel?: string;
  headline: string;
  tagline?: string;
  body: string;
  points?: readonly string[];
  showFirstVisitLink?: boolean;
  stats?: readonly TimelineStat[];
  badges?: readonly string[];
  type: TimelineItemType;
  theme: ThemeKey;
  eraTheme?: EraThemeKey;
  companyKey?: TimelineCompanyKey;
  stamps?: readonly ChapterStamp[];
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
    ctaLabel: "Our Journey",
    menuLabel: "Menu",
    closeLabel: "Close",
    menuLinks: [
      { label: "Home", href: "#hero" },
      { label: "Our Mission", href: "#statement" },
      { label: "Our Journey", href: "#journey" },
      { label: "Our Journey", href: "#Journey" },
    ],
    companiesHeading: "The Ecosystem",
  },
  hero: {
    ariaLabel: "Alliance Group of Companies introduction",
    scrollHint: "Scroll to explore",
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
    title: "Fifteen years of momentum",
    subtitle:
      "Milestones that shaped Alliance Group and launched four dedicated ventures across EdTech, software, higher education, and institutional growth.",
    items: [
      {
        id: "founding-2011",
        year: "2011",
        milestone: "Student Alliance begins",
        caption: "2011 — Student Alliance begins",
        quote: "Foundation in Mathematics teaching and academic training in Mumbai.",
        image:
          "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
        alt: "Bright modern workspace where Alliance Group began its operations",
        speed: -0.14,
        size: "lg",
        column: "left",
        offsetTop: "0rem",
        grayscaleReveal: true,
      },
      {
        id: "robotics-2012",
        year: "2012",
        milestone: "Technology enters education",
        caption: "2012 — Technology enters education",
        quote: "Hands-on robotics workshops introduced alongside engineering teaching.",
        image:
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
        alt: "University students collaborating around practical technology tools",
        speed: 0.16,
        size: "sm",
        column: "right",
        offsetTop: "4rem",
        grayscaleReveal: false,
      },
      {
        id: "labs-2015",
        year: "2015",
        milestone: "From workshops to labs",
        caption: "2015 — From workshops to labs",
        quote: "Expanded from short workshops to permanent institutional robotics laboratories.",
        emphasis: ["permanent", "laboratories."],
        image:
          "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1100&q=80",
        alt: "Mentor guiding students through a practical robotics lab",
        speed: -0.1,
        size: "md",
        column: "center",
        offsetTop: "1rem",
        grayscaleReveal: true,
      },
      {
        id: "student-alliance-llp-2016",
        year: "2016",
        milestone: "Student Alliance LLP & Edu-Momentum",
        caption: "2016 — Student Alliance LLP (12 September 2016)",
        quote: "Student Alliance LLP incorporated, followed by Edu Momentum LLP.",
        image:
          "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1100&q=80",
        alt: "Team working together across STEM and institutional solutions",
        speed: 0.12,
        size: "md",
        column: "left",
        offsetTop: "2rem",
        grayscaleReveal: false,
      },
      {
        id: "recognition-2018",
        year: "2018",
        milestone: "2,213 schools & state recognition",
        caption: "2018 — 2,213 schools & state honours",
        quote: "Best Start-up Idea Award and STEM expansion across 2,213 schools.",
        image:
          "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
        alt: "Leadership and strategy team reviewing institutional growth",
        speed: -0.18,
        size: "lg",
        column: "right",
        offsetTop: "0rem",
        grayscaleReveal: true,
      },
      {
        id: "nexcore-alliance-2019",
        year: "2019",
        milestone: "Nexcore Alliance IT vertical",
        caption: "2019 — Nexcore Alliance & national awards",
        quote: "Global Outreach & Tech Awards alongside custom IT expansion.",
        image:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80",
        alt: "Awards ceremony and milestone celebration",
        speed: 0.14,
        size: "sm",
        column: "center",
        offsetTop: "3rem",
        grayscaleReveal: false,
      },
      {
        id: "global-states-2022",
        year: "2022",
        milestone: "11 states & 23,000+ installations",
        caption: "2022 — 11 states & 23,000+ installations",
        quote: "Scaling Smart Boards and enterprise software delivery across 11 states.",
        image:
          "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1100&q=80",
        alt: "Institutional campuses served across 11 states",
        speed: -0.12,
        size: "md",
        column: "left",
        offsetTop: "1rem",
        grayscaleReveal: true,
      },
      {
        id: "nexcore-llp-2024",
        year: "2024",
        milestone: "Nexcore Alliance LLP incorporated",
        caption: "2024 — Nexcore Alliance LLP (9 December 2024)",
        quote: "Dedicated enterprise AI, SaaS, cloud and Odoo ERP venture incorporated.",
        image:
          "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1100&q=80",
        alt: "Technology and strategy team collaborating on enterprise systems",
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
    eyebrow: "Our journey",
    title: "15 years of milestones",
    subtitle:
      "From Student Alliance in 2011 to the Alliance Group ecosystem in 2026.",
    visitLabel: "Visit website",
    servicesLabel: "Core focus",
    sincePrefix: "Since",
  },
  companies: [
    {
      id: "nexcore-institute",
      themeKey: "nexcore-institute",
      name: "Nexcore Institute",
      logo: "/logo/nexcore_institute.png",
      startYear: 2025,
      launchYear: "2025",
      taglinePrefix: "Degrees for a tech-driven ",
      taglineAccent: "future",
      description:
        "Nexcore Institute of Technology in Kurla West, Mumbai offers degree programs in AI & Data Science and Multimedia & Animation, built on practical, industry-led learning.",
      services: [
        "Industry-led AI & Data Science degrees",
        "Multimedia & Animation studio tracks",
        "Live capstone labs & mentor guidance",
        "Portfolio coaching & career readiness",
      ],
      image:
        "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80",
      alt: "Students working on applied engineering and software systems at Nexcore Institute",
      url: "https://nexcoreinstitute.org",
      accentVar: "var(--color-orange)",
      tintVar: "var(--color-orange-tint)",
      accentHex: "#F28C28",
      flood: {
        bg: "#F28C28",
        text: "#0B1F3A",
        ring: "#0B1F3A",
      },
    },
    {
      id: "nexcore-alliance",
      themeKey: "nexcore-alliance",
      name: "Nexcore Alliance",
      logo: "/logo/nexcore_alliance_cropped.png",
      startYear: 2019,
      launchYear: "2024",
      taglinePrefix: "Custom software built to ",
      taglineAccent: "scale",
      description:
        "Nexcore Alliance is a Mumbai-based IT partner building custom software, SaaS platforms, AI solutions, cloud infrastructure and Odoo ERP for businesses ready to grow digitally.",
      services: [
        "Custom software & SaaS engineering",
        "Applied AI & workflow automation",
        "Scalable cloud infrastructure",
        "End-to-end Odoo ERP implementations",
      ],
      image:
        "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1400&q=80",
      alt: "Technology and strategy team collaborating across a conference table at Nexcore Alliance",
      url: "https://nexcorealliance.com",
      accentVar: "var(--color-blue)",
      tintVar: "var(--color-blue-tint)",
      accentHex: "#1E6FD9",
      flood: {
        bg: "#1E6FD9",
        text: "#FFFFFF",
        ring: "#FFFFFF",
      },
    },
    {
      id: "student-alliance",
      themeKey: "student-alliance",
      name: "Student Alliance",
      logo: "/logo/student_alliance_cropped.png",
      startYear: 2011,
      launchYear: "2016",
      taglinePrefix: "Powering India's smart ",
      taglineAccent: "classrooms",
      description:
        "Student Alliance has been India's EdTech transformation partner since 2011, equipping schools, colleges and boardrooms with interactive panels, STEM labs and digital infrastructure.",
      services: [
        "Interactive smart classroom panels",
        "Turnkey STEM & robotics labs",
        "Campus & boardroom AV infrastructure",
        "Nationwide educator enablement",
      ],
      image:
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80",
      alt: "Students collaborating in a digitally enabled classroom equipped by Student Alliance",
      url: "https://studentalliancellp.com",
      accentVar: "var(--color-green)",
      tintVar: "var(--color-green-tint)",
      accentHex: "#1F7A45",
      flood: {
        bg: "#1F7A45",
        text: "#FFFFFF",
        ring: "#FFFFFF",
      },
    },
    {
      id: "edu-momentum",
      themeKey: "edumomentum",
      name: "Edu-Momentum",
      logo: "/logo/edumomentum_cropped.png",
      startYear: 2016,
      taglinePrefix: "Empowering education through ",
      taglineAccent: "innovation",
      description:
        "Edu-Momentum bridges traditional learning and modern technology through STEM programs, coding and data science courses, and job-oriented training for students and educators.",
      services: [
        "Hands-on STEM curriculum tracks",
        "Applied coding & data science courses",
        "Job-oriented learner bootcamps",
        "Modern technology training for educators",
      ],
      image:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
      alt: "Analytics and educational innovation workspace at Edu-Momentum",
      url: "https://www.edumomentum.com",
      accentVar: "var(--color-navy)",
      tintVar: "var(--color-navy-tint)",
      accentHex: "#0B1F3A",
      flood: {
        bg: "#0B1F3A",
        text: "#FFF8EE",
        ring: "#F28C28",
      },
    },
  ] satisfies CompanyItem[],
  themes: {
    group: {
      accent: "#F28C28",
      accentText: "#B45309",
      secondary: "#0B1F3A",
      ink: "#0B1F3A",
      tint: "#EEF4FD",
    },
    "student-alliance": {
      accent: "#0F7C46",
      accentText: "#0F7C46",
      secondary: "#E13F45",
      ink: "#1B1B3A",
      tint: "#EAF5EF",
    },
    "nexcore-alliance": {
      accent: "#1FA5D6",
      accentText: "#08739E",
      secondary: "#D9582A",
      ink: "#242424",
      tint: "#E8F6FC",
    },
    "nexcore-institute": {
      accent: "#2283C0",
      accentText: "#1A6FA6",
      secondary: "#F47A0C",
      ink: "#242424",
      tint: "#EAF2FA",
    },
    edumomentum: {
      accent: "#3A8AD8",
      accentText: "#2B6CB0",
      secondary: "#242424",
      ink: "#242424",
      tint: "#EAF2FC",
    },
  } satisfies Record<ThemeKey, CompanyTheme>,
  eraThemes: {
    "student-alliance": {
      bg: "#0C843C",
      bgCss: "var(--journey-student-bg, #0C843C)",
      tintBg: "#EAF6EE",
      text: "#FFFFFF",
      textCss: "var(--journey-white, #FFFFFF)",
      tintText: "#0B1D3A",
      accent: "#B8F0C8",
      accentCss: "var(--journey-student-accent, #B8F0C8)",
      accentText: "#ECFFF1",
      accentTextCss: "var(--journey-student-accent-text, #ECFFF1)",
      tintAccent: "#0C843C",
      secondary: "#F28C1A",
      secondaryCss: "var(--journey-brand-orange, #F28C1A)",
      outline: "#FFFFFF",
      outlineCss: "var(--journey-white, #FFFFFF)",
      tintOutline: "#0B1D3A",
      buttonBgCss: "var(--journey-student-accent, #B8F0C8)",
      buttonTextCss: "var(--journey-surface-text, #0B1D3A)",
      surfaceBgCss: "var(--journey-surface-bg, #FFFFFF)",
      surfaceTextCss: "var(--journey-surface-text, #0B1D3A)",
      dividerCss: "var(--journey-divider-light)",
    },
    "edu-momentum": {
      bg: "#1B4F9C",
      bgCss: "var(--journey-edu-bg, #1B4F9C)",
      tintBg: "#EEF4FD",
      text: "#FFFFFF",
      textCss: "var(--journey-white, #FFFFFF)",
      tintText: "#0B1D3A",
      accent: "#9AD4FF",
      accentCss: "var(--journey-edu-accent, #9AD4FF)",
      accentText: "#CFE9FF",
      accentTextCss: "var(--journey-edu-accent-text, #CFE9FF)",
      tintAccent: "#1B4F9C",
      secondary: "#FFFFFF",
      secondaryCss: "var(--journey-white, #FFFFFF)",
      outline: "#FFFFFF",
      outlineCss: "var(--journey-white, #FFFFFF)",
      tintOutline: "#0B1D3A",
      buttonBgCss: "var(--journey-edu-accent, #9AD4FF)",
      buttonTextCss: "var(--journey-surface-text, #0B1D3A)",
      surfaceBgCss: "var(--journey-surface-bg, #FFFFFF)",
      surfaceTextCss: "var(--journey-surface-text, #0B1D3A)",
      dividerCss: "var(--journey-divider-light)",
    },
    "nexcore-alliance": {
      bg: "#2B2B2B",
      bgCss: "var(--journey-nexcore-bg, #2B2B2B)",
      tintBg: "#FFF4E6",
      text: "#FFFFFF",
      textCss: "var(--journey-white, #FFFFFF)",
      tintText: "#0B1D3A",
      accent: "#F28C1A",
      accentCss: "var(--journey-nexcore-accent, #F28C1A)",
      accentText: "#F28C1A",
      accentTextCss: "var(--journey-nexcore-accent, #F28C1A)",
      tintAccent: "#B05604",
      secondary: "#29B1E5",
      secondaryCss: "var(--journey-nexcore-secondary, #29B1E5)",
      outline: "#FFFFFF",
      outlineCss: "var(--journey-white, #FFFFFF)",
      tintOutline: "#0B1D3A",
      buttonBgCss: "var(--journey-nexcore-accent, #F28C1A)",
      buttonTextCss: "var(--journey-surface-text, #0B1D3A)",
      surfaceBgCss: "var(--journey-surface-bg, #FFFFFF)",
      surfaceTextCss: "var(--journey-surface-text, #0B1D3A)",
      dividerCss: "var(--journey-divider-light)",
    },
    "student-alliance-global": {
      bg: "#24246C",
      bgCss: "var(--journey-global-bg, #24246C)",
      tintBg: "#EEF4FD",
      text: "#FFFFFF",
      textCss: "var(--journey-white, #FFFFFF)",
      tintText: "#0B1D3A",
      accent: "#FF7A7A",
      accentCss: "var(--journey-global-accent, #FF7A7A)",
      accentText: "#FF7A7A",
      accentTextCss: "var(--journey-global-accent, #FF7A7A)",
      tintAccent: "#24246C",
      secondary: "#6FD39A",
      secondaryCss: "var(--journey-global-secondary, #6FD39A)",
      outline: "#FFFFFF",
      outlineCss: "var(--journey-white, #FFFFFF)",
      tintOutline: "#0B1D3A",
      buttonBgCss: "var(--journey-global-accent, #FF7A7A)",
      buttonTextCss: "var(--journey-surface-text, #0B1D3A)",
      surfaceBgCss: "var(--journey-surface-bg, #FFFFFF)",
      surfaceTextCss: "var(--journey-surface-text, #0B1D3A)",
      dividerCss: "var(--journey-divider-light)",
    },
    "nexcore-institute": {
      bg: "#0B1B2E",
      bgCss: "var(--journey-institute-bg, #0B1B2E)",
      tintBg: "#EEF4FD",
      text: "#FFFFFF",
      textCss: "var(--journey-white, #FFFFFF)",
      tintText: "#0B1D3A",
      accent: "#35A8E8",
      accentCss: "var(--journey-institute-accent, #35A8E8)",
      accentText: "#35A8E8",
      accentTextCss: "var(--journey-institute-accent, #35A8E8)",
      tintAccent: "#1565A8",
      secondary: "#F28C1A",
      secondaryCss: "var(--journey-brand-orange, #F28C1A)",
      outline: "#FFFFFF",
      outlineCss: "var(--journey-white, #FFFFFF)",
      tintOutline: "#0B1D3A",
      buttonBgCss: "var(--journey-institute-accent, #35A8E8)",
      buttonTextCss: "var(--journey-surface-text, #0B1D3A)",
      surfaceBgCss: "var(--journey-surface-bg, #FFFFFF)",
      surfaceTextCss: "var(--journey-surface-text, #0B1D3A)",
      dividerCss: "var(--journey-divider-light)",
    },
    ecosystem: {
      bg: "#F2EEE6",
      bgCss: "var(--journey-cream, #F2EEE6)",
      tintBg: "#F2EEE6",
      text: "#0B1D3A",
      textCss: "var(--journey-navy, #0B1D3A)",
      tintText: "#0B1D3A",
      accent: "#F28C1A",
      accentCss: "var(--journey-brand-orange, #F28C1A)",
      accentText: "#9A4A03",
      accentTextCss: "var(--journey-cream-accent-text, #9A4A03)",
      tintAccent: "#9A4A03",
      secondary: "#0C843C",
      secondaryCss: "var(--journey-student-bg, #0C843C)",
      outline: "#0B1D3A",
      outlineCss: "var(--journey-navy, #0B1D3A)",
      tintOutline: "#0B1D3A",
      buttonBgCss: "var(--journey-navy, #0B1D3A)",
      buttonTextCss: "var(--journey-white, #FFFFFF)",
      surfaceBgCss: "var(--journey-surface-bg, #FFFFFF)",
      surfaceTextCss: "var(--journey-surface-text, #0B1D3A)",
      dividerCss: "var(--journey-divider-dark)",
    },
  } satisfies Record<EraThemeKey, EraTheme>,
  chapters: [
    {
      id: "foundation",
      no: "01",
      label: "Student Alliance",
      title: "FOUNDATION YEARS",
      giantWord: "FOUNDATION",
      years: [2011, 2012],
      theme: "student-alliance",
    },
    {
      id: "labs",
      no: "02",
      label: "Student Alliance",
      title: "FROM WORKSHOPS TO LABS",
      giantWord: "LABORATORIES",
      years: [2015, 2016],
      theme: "student-alliance",
    },
    {
      id: "recognition",
      no: "03",
      label: "Expansion & IT",
      title: "EXPANSION & RECOGNITION",
      giantWord: "RECOGNITION",
      years: [2017, 2018, 2019],
      theme: "nexcore-alliance",
      marqueeBadges: [
        "Best Start-up Idea Award",
        "Best Use of Technology Award",
        "Global Outreach Awards",
        "Golden Book of World Records",
        "Top 5 Start-up in Maharashtra",
      ],
      break: {
        image:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1400&q=80",
        alt: "Award ceremony and institutional milestone celebration",
        year: "2019",
        caption: "2019 — Awards and innovation",
      },
    },
    {
      id: "global",
      no: "04",
      label: "Student Alliance Global",
      title: "GLOBAL & ENTERPRISE",
      giantWord: "ENTERPRISE",
      years: [2022, 2023, 2024],
      theme: "student-alliance-global",
    },
    {
      id: "institute",
      no: "05",
      label: "Nexcore Institute",
      title: "NEXCORE INSTITUTE",
      giantWord: "INSTITUTE",
      years: [2025],
      theme: "nexcore-institute",
    },
    {
      id: "ecosystem",
      no: "06",
      label: "Alliance Group",
      title: "THE ECOSYSTEM",
      giantWord: "ECOSYSTEM",
      years: [2026],
      theme: "ecosystem",
    },
  ] satisfies EraChapterSpec[],
  footprint: [
    { name: "Maharashtra", year: 2011 },
    { name: "Robotics Labs", year: 2015 },
    { name: "2,213 Schools", year: 2018 },
    { name: "11 States", year: 2022 },
    { name: "Global Ecosystem", year: 2025 },
  ] satisfies FootprintState[],
  // TODO: Swap placeholder Unsplash/company stamp URLs below with real archival milestone photography later.
  timeline: {
    openingLabel: "The journey begins",
    ecosystemLabel: "Four specialised ventures",
    uiColors: {
      breakAccent: "var(--journey-break-gold, #FFB066)",
      ruleColor: "var(--journey-rule-red, #DE3836)",
      surfaceBg: "var(--journey-surface-bg, #FFFFFF)",
      surfaceText: "var(--journey-surface-text, #0B1D3A)",
      fadeToBg: "linear-gradient(to bottom, transparent 0%, var(--color-bg, #ffffff) 100%)",
      breakScrim: "linear-gradient(to top, rgba(11,31,58,0.82) 0%, rgba(11,31,58,0) 100%)",
    },
    items: [
      {
        year: "2011",
        dateLabel: "July 2011",
        headline: "Student Alliance",
        tagline: "From the Student Academy to labs, robotics and smart panels",
        body: "Student Alliance's Student Academy began in 2011 as a coaching institute, growing from Maths coaching into STEM and robotics labs, 23,000+ smart panels across 11 states, and 2,700+ GeM orders.",
        points: [
          "Student Alliance's Student Academy began in 2011 as a coaching institute",
          "Maths coaching grew into STEM and robotics workshops, then robotics and STEM labs",
          "The Student Academy proprietorship became Student Alliance in 2016",
          "Turnkey lab setups across 9 categories: painting, wiring, furniture, equipment and training",
          "Serves schools through junior colleges",
          "Smart panels since 2018: 23,000+ panels across 11 states",
          "2,700+ orders on GeM (Government e-Marketplace), rated 4.1 out of 5",
        ],
        showFirstVisitLink: true,
        type: "chapter",
        theme: "student-alliance",
        eraTheme: "student-alliance",
        companyKey: "student-alliance",
      },
      {
        year: "2012",
        headline: "Technology enters education",
        body: "Robotics workshops introduced, taking learning beyond textbooks and into practical technology. The founder also began his Assistant Professor career in Electronics & Telecommunication Engineering in July 2012.",
        points: [
          "Introduced practical robotics workshops beyond textbooks",
          "Founder began Assistant Professor role in E&TC (July 2012)",
        ],
        stats: [{ value: "July 2012", label: "Assistant Professor career began" }],
        type: "chapter",
        theme: "student-alliance",
        eraTheme: "student-alliance",
        companyKey: "student-alliance",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1100&q=80",
            alt: "Hands-on robotics and engineering workshop",
            caption: "Practical robotics workshops",
            borderAccent: "blue",
          },
          {
            src: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80",
            alt: "Applied electronics and engineering workspace",
            caption: "Engineering instruction",
            borderAccent: "green",
          },
        ],
      },
      {
        year: "2015",
        headline: "From workshops to laboratories",
        body: "Expanded into full-scale robotics laboratory setups, moving from short-term workshops to permanent institutional infrastructure.",
        points: [
          "Expanded into full-scale robotics laboratory setups",
          "Moved from workshops to permanent campus infrastructure",
        ],
        type: "chapter",
        theme: "student-alliance",
        eraTheme: "student-alliance",
        companyKey: "student-alliance",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1100&q=80",
            alt: "Permanent technology and robotics laboratory workstations",
            caption: "Robotics lab infrastructure",
            borderAccent: "green",
          },
          {
            src: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80",
            alt: "Students building projects inside a campus lab",
            caption: "Institutional lab setups",
            borderAccent: "orange",
          },
        ],
      },
      {
        year: "2016",
        dateLabel: "12 September 2016",
        headline: "Student Alliance LLP incorporated",
        body: "The education venture received its formal business structure, creating a dedicated platform for EdTech, robotics and institutional solutions.",
        points: [
          "Formal LLP business structure incorporated (12 September 2016)",
          "Dedicated platform for EdTech, robotics & institutional solutions",
        ],
        type: "launch",
        theme: "student-alliance",
        eraTheme: "student-alliance",
        companyKey: "student-alliance",
      },
      {
        year: "2016",
        dateLabel: "2016 · Edu Momentum LLP",
        headline: "Edu Momentum LLP",
        tagline: "Empowering education through innovation",
        body: "Edu-Momentum bridges traditional learning and modern technology through STEM programs, coding and data science courses, and job-oriented training for students and educators.",
        points: [
          "Hands-on STEM curriculum tracks",
          "Applied coding & data science courses",
          "Job-oriented learner bootcamps",
          "Modern technology training for educators",
        ],
        showFirstVisitLink: true,
        type: "chapter",
        theme: "edumomentum",
        eraTheme: "edu-momentum",
        companyKey: "edu-momentum",
      },
      {
        year: "2017",
        headline: "Multi-state school expansion",
        body: "Student Alliance expanded its smart classroom and STEM infrastructure across multiple Indian states.",
        points: [
          "Expanded school partnerships across Indian states",
          "Scaled turnkey STEM & digital infrastructure",
        ],
        badges: ["Multi-state growth"],
        type: "chapter",
        theme: "student-alliance",
        eraTheme: "student-alliance",
        companyKey: "student-alliance",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1100&q=80",
            alt: "University campus representing regional expansion across India",
            caption: "Inter-state campus presence",
            borderAccent: "orange",
          },
        ],
      },
      {
        year: "2018",
        headline: "National recognition and STEM expansion",
        body: "Major recognition for innovation and entrepreneurship, including the Best Start-up Idea award from the Maharashtra Start-up and Innovation Council, presented by the Chief Minister of Maharashtra. The group pitch reports 2,213 schools and 9+ laboratory categories.",
        points: [
          "Best Start-up Idea award from Maharashtra Innovation Council",
          "Scaled across 2,213 schools and 9+ laboratory categories",
        ],
        stats: [
          { value: "2,213", label: "schools" },
          { value: "9+", label: "laboratory categories" },
        ],
        badges: ["Best Start-up Idea Award"],
        type: "chapter",
        theme: "student-alliance",
        eraTheme: "student-alliance",
        companyKey: "student-alliance",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1100&q=80",
            alt: "Innovation leadership and strategy presentation",
            caption: "State start-up recognition",
            borderAccent: "blue",
          },
          {
            src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
            alt: "Team scaling STEM education across schools",
            caption: "STEM network growth",
            borderAccent: "green",
          },
        ],
      },
      {
        year: "2019",
        headline: "Nexcore Alliance",
        tagline: "Custom software built to scale",
        body: "Best Use of Technology Award, Global Outreach Awards; Golden Book of World Records recognition for STEM and Robotics Education; Top 5 Start-up in Maharashtra recognition. Expansion of institutional and enterprise IT work.",
        points: [
          "Custom software, SaaS engineering & applied AI automation",
          "Scalable cloud infrastructure & Odoo ERP implementations",
          "Best Use of Technology, Global Outreach & Top 5 Start-up awards",
        ],
        showFirstVisitLink: true,
        badges: [
          "Best Use of Technology Award",
          "Global Outreach Awards",
          "Golden Book of World Records",
          "Top 5 Start-up in Maharashtra",
        ],
        type: "chapter",
        theme: "nexcore-alliance",
        eraTheme: "nexcore-alliance",
        companyKey: "nexcore-alliance",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80",
            alt: "Award and recognition celebration",
            caption: "National award honours",
            borderAccent: "green",
          },
        ],
      },
      {
        year: "2022",
        headline: "11-state footprint & 23,000+ Smart Boards",
        body: "IT services developed as a specialised operation alongside nationwide Smart Board and institutional deployments across 11 states.",
        points: [
          "Reached 11 states with 23,000+ Smart Board installations",
          "Developed specialised software & enterprise IT operations",
        ],
        stats: [
          { value: "11", label: "states reached" },
          { value: "23,000+", label: "Smart Boards" },
        ],
        type: "chapter",
        theme: "nexcore-alliance",
        eraTheme: "student-alliance-global",
        companyKey: "student-alliance",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1400&q=80",
            alt: "Dedicated IT and enterprise software delivery team",
            caption: "11-state scale & IT operations",
            borderAccent: "green",
          },
          {
            src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1100&q=80",
            alt: "Software engineering team building custom platforms",
            caption: "Custom software & solutions",
            borderAccent: "orange",
          },
        ],
      },
      {
        year: "2023",
        headline: "Global expansion & institutional scale",
        body: "Student Alliance and IT operations scaled across 11 Indian states and expanding international institutional engagements.",
        points: [
          "Consolidated delivery across 11 states in India",
          "Expanded international education & enterprise engagements",
        ],
        stats: [{ value: "11", label: "states served" }],
        badges: ["11 States"],
        type: "chapter",
        theme: "student-alliance",
        eraTheme: "student-alliance-global",
        companyKey: "student-alliance",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
            alt: "Regional rollout and operations leadership across 11 states",
            caption: "11-state footprint",
            borderAccent: "orange",
          },
        ],
      },
      {
        year: "2024",
        dateLabel: "9 December 2024",
        headline: "Nexcore Alliance LLP incorporated",
        body: "The IT business received its formal LLP identity on 9 December 2024, focused on enterprise software, AI, SaaS, cloud and digital transformation.",
        points: [
          "Formal LLP identity incorporated (9 December 2024)",
          "Focused on enterprise software, AI, SaaS & cloud delivery",
        ],
        type: "launch",
        theme: "nexcore-alliance",
        eraTheme: "student-alliance-global",
        companyKey: "nexcore-alliance",
      },
      {
        year: "2025",
        headline: "Nexcore Institute of Technology",
        tagline: "Degrees for a tech-driven future",
        body: "Nexcore Institute of Technology began its industry-integrated education journey with B.Voc programmes in Data Science & AI and Multimedia & Animation, reaching 11 states overall.",
        points: [
          "Industry-led AI & Data Science degrees and B.Voc programmes",
          "Multimedia & Animation studio tracks with live capstone labs",
          "Portfolio coaching, mentor guidance & career readiness across 11 states",
        ],
        showFirstVisitLink: true,
        badges: [
          "11 States",
          "B.Voc Data Science & AI",
          "B.Voc Multimedia & Animation",
        ],
        type: "launch",
        theme: "nexcore-institute",
        eraTheme: "nexcore-institute",
        companyKey: "nexcore-institute",
      },
      {
        year: "2026",
        headline: "The Alliance Group ecosystem",
        body: "Four specialised business verticals, 91 professionals in the latest internal team count, 23,000+ Smart Board installations across 11 states and an expanding international footprint.",
        points: [
          "Four specialised business verticals across 11 states",
          "23,000+ Smart Board installations across 2,213 schools",
          "Growing national & international institutional footprint",
        ],
        stats: [
          { value: "4", label: "specialised business verticals" },
          { value: "11", label: "states" },
          { value: "23,000+", label: "Smart Board installations" },
        ],
        type: "ecosystem",
        theme: "group",
        eraTheme: "ecosystem",
        companyKey: "alliance-group",
      },
    ] satisfies TimelineItem[],
  },
  footer: {
    tagline:
      "Uniting education, industry, and student ambition under one trusted roof since 2011.",
    companiesLabel: "Our Companies",
    navLabel: "Navigation",
    copyright: "2026 © Alliance Group of Companies",
  },
} as const;

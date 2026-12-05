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

export interface CompanyFloodConfig {
  bg: string;
  text: string;
  ring: string;
}

export interface CompanyItem {
  id: string;
  name: string;
  logo: string;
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

export type TimelineItemType = "chapter" | "launch" | "ecosystem";

export type TimelineCompanyKey =
  | "student-alliance"
  | "nexcore-alliance"
  | "nexcore-institute";

export interface TimelineItem {
  year: string;
  yearLabel?: string;
  dateLabel?: string;
  headline: string;
  body: string;
  stats?: readonly TimelineStat[];
  badges?: readonly string[];
  type: TimelineItemType;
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
    eyebrow: "Our journey",
    title: "15 years of milestones",
    subtitle:
      "From the first classroom in 2011 to the Alliance Group ecosystem in 2026.",
    visitLabel: "Visit website",
    servicesLabel: "Core focus",
    sincePrefix: "Since",
  },
  companies: [
    {
      id: "nexcore-institute",
      name: "Nexcore Institute",
      logo: "/logo/nexcore_institute.png",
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
      name: "Nexcore Alliance",
      logo: "/logo/nexcore_alliance_cropped.png",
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
      name: "Student Alliance",
      logo: "/logo/student_alliance_cropped.png",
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
      name: "Edu-Momentum",
      logo: "/logo/edumomentum_cropped.png",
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
  // TODO: Swap placeholder Unsplash/company stamp URLs below with real archival milestone photography later.
  timeline: {
    openingLabel: "The journey begins",
    ecosystemLabel: "Four specialised ventures",
    theme: {
      chapterText: "#0B1F3A",
      chapterRule: "rgba(11, 31, 58, 0.25)",
      statAccent: "#F28C28",
      badgeBorder: "rgba(11, 31, 58, 0.28)",
      prefixNavy: "#0B1F3A",
      highlightOrange: "#F28C28",
      cardSurface: "#FFFFFF",
      borderAccents: {
        orange: "#F28C28",
        blue: "#1E6FD9",
        green: "#1F7A45",
        navy: "#0B1F3A",
      } satisfies Record<AccentKey, string>,
      ecosystemPanel: {
        bg: "#0B1F3A",
        text: "#FFF8EE",
        accent: "#F28C28",
        ring: "#F28C28",
      },
      rail: {
        track: "rgba(11, 31, 58, 0.18)",
        fill: "#F28C28",
        activeDot: "#F28C28",
        activeBorder: "#0B1F3A",
        inactiveDot: "#FFF8EE",
        inactiveBorder: "rgba(11, 31, 58, 0.45)",
        activeLabel: "#0B1F3A",
        inactiveLabel: "rgba(11, 31, 58, 0.65)",
      },
    },
    items: [
      {
        year: "2011",
        headline: "The first classroom",
        body: "Started the education journey through Mathematics teaching and academic training in Mumbai. The foundation of what would become Student Alliance.",
        stats: [{ value: "July 2011", label: "Academic teaching career began" }],
        type: "chapter",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
            alt: "Classroom and academic mentoring environment in Mumbai",
            caption: "Mumbai classroom beginnings",
            borderAccent: "orange",
          },
          {
            src: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1100&q=80",
            alt: "Educators and learners in a collaborative classroom session",
            caption: "Mathematics & training",
            borderAccent: "blue",
          },
        ],
      },
      {
        year: "2012",
        headline: "Technology enters education",
        body: "Robotics workshops introduced, taking learning beyond textbooks and into practical technology. The founder also began his Assistant Professor career in Electronics & Telecommunication Engineering in July 2012.",
        stats: [{ value: "July 2012", label: "Assistant Professor career began" }],
        type: "chapter",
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
        year: "2014",
        dateLabel: "14 May 2014",
        headline: "From workshops to laboratories",
        body: "Expanded into full-scale robotics laboratory setups, moving from short-term workshops to permanent institutional infrastructure.",
        type: "chapter",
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
        type: "launch",
        companyKey: "student-alliance",
      },
      {
        year: "2017",
        headline: "Expansion into Karnataka",
        body: "Student Alliance expanded its published state footprint beyond Maharashtra.",
        badges: ["Karnataka"],
        type: "chapter",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1100&q=80",
            alt: "University campus representing regional expansion across Karnataka",
            caption: "Inter-state campus presence",
            borderAccent: "orange",
          },
        ],
      },
      {
        year: "2018",
        headline: "National recognition and STEM expansion",
        body: "Major recognition for innovation and entrepreneurship, including the Best Start-up Idea award from the Maharashtra Start-up and Innovation Council, presented by the Chief Minister of Maharashtra. The group pitch reports 2,213 schools and 9+ laboratory categories.",
        stats: [
          { value: "2,213", label: "schools" },
          { value: "9+", label: "laboratory categories" },
        ],
        badges: ["Best Start-up Idea Award"],
        type: "chapter",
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
        headline: "A year of awards, innovation and government-facing work",
        body: "Best Use of Technology Award, Global Outreach Awards; Golden Book of World Records recognition for STEM and Robotics Education; Top 5 Start-up in Maharashtra recognition. Expansion of institutional and government technology work.",
        badges: [
          "Best Use of Technology Award",
          "Global Outreach Awards",
          "Golden Book of World Records",
          "Top 5 Start-up in Maharashtra",
        ],
        type: "chapter",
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
        year: "2020",
        headline: "Rajasthan expansion and patented innovation",
        body: "Student Alliance's published expansion reached Rajasthan. Founder’s research and innovation record included two Australian innovation patents recorded as granted in 2020, covering AI-based emotional recognition and IoT/AI wheelchair control.",
        stats: [
          {
            value: "2",
            label: "Australian innovation patents granted in 2020",
          },
        ],
        badges: ["Rajasthan"],
        type: "chapter",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
            alt: "Research analytics and patented IoT/AI engineering systems",
            caption: "AI & IoT research patents",
            borderAccent: "orange",
          },
          {
            src: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80",
            alt: "Assistive technology and hardware innovation",
            caption: "Granted innovation systems",
            borderAccent: "blue",
          },
        ],
      },
      {
        year: "2021",
        headline: "Documented government procurement",
        body: "GeM order compilation records 78 order entries, including Atal Innovation Mission / Atal Tinkering Lab, Government Law College Ernakulam, Kerala Agricultural University, Department of Science & Technology and other government and institutional buyers.",
        stats: [{ value: "78", label: "GeM order entries" }],
        type: "chapter",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1100&q=80",
            alt: "Public universities and institutional campuses served via GeM",
            caption: "Public & institutional labs",
            borderAccent: "blue",
          },
          {
            src: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1100&q=80",
            alt: "Atal Tinkering Lab and STEM training setup",
            caption: "ATL & institutional deployments",
            borderAccent: "green",
          },
        ],
      },
      {
        year: "2022",
        yearLabel: "2022–23",
        headline: "The IT business takes shape",
        body: "IT services developed as a specialised operation, serving customised software and international technology requirements.",
        type: "chapter",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1400&q=80",
            alt: "Dedicated IT and enterprise software delivery team",
            caption: "Enterprise IT operations",
            borderAccent: "green",
          },
          {
            src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1100&q=80",
            alt: "Software engineering team building custom platforms",
            caption: "Custom software & international work",
            borderAccent: "orange",
          },
        ],
      },
      {
        year: "2023",
        headline: "Expansion into Uttar Pradesh",
        body: "Student Alliance's published geographic expansion reached its fourth state.",
        stats: [{ value: "4th", label: "state reached" }],
        badges: ["Uttar Pradesh"],
        type: "chapter",
        stamps: [
          {
            src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
            alt: "Regional rollout and operations leadership across four states",
            caption: "Four-state footprint",
            borderAccent: "orange",
          },
        ],
      },
      {
        year: "2024",
        dateLabel: "9 December 2024",
        headline: "Nexcore Alliance LLP incorporated",
        body: "The IT business received its formal LLP identity, focused on enterprise software, AI, SaaS, cloud and digital transformation.",
        type: "launch",
        companyKey: "nexcore-alliance",
      },
      {
        year: "2025",
        headline: "Assam and Nexcore Institute",
        body: "Student Alliance's published footprint expanded into Assam. Nexcore Institute of Technology began its industry-integrated education journey with B.Voc programmes in Data Science & AI and Multimedia & Animation.",
        badges: [
          "Assam",
          "B.Voc Data Science & AI",
          "B.Voc Multimedia & Animation",
        ],
        type: "launch",
        companyKey: "nexcore-institute",
      },
      {
        year: "2026",
        headline: "The Alliance Group ecosystem",
        body: "Four specialised business verticals, 91 professionals in the latest internal team count, 23,000+ Smart Board installations and an expanding international business footprint.",
        stats: [
          { value: "4", label: "specialised business verticals" },
          {
            value: "91",
            label: "professionals (latest internal team count)",
          },
          { value: "23,000+", label: "Smart Board installations" },
        ],
        type: "ecosystem",
      },
    ] satisfies TimelineItem[],
  },
  footer: {
    tagline:
      "Uniting education, industry, and student ambition under one trusted roof since 2011.",
    companiesLabel: "Our Companies",
    navLabel: "Navigation",
    copyright: "© Alliance Group of Companies, Since 2011",
  },
} as const;

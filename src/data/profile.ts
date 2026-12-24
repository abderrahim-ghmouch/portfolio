export interface SpecItem {
  label: string;
  value: string;
}

export interface StackCategory {
  category: string;
  items: string[];
}

export type ProjectIcon = 'rocket' | 'sparkles' | 'layers';

export interface ProjectItem {
  slug: string;
  title: string;
  description: string;
  icon: ProjectIcon;
  image?: string;
  gradient: string;
  about?: string;
  features?: string[];
  url?: string;
  year?: string;
  users?: string;
  tech?: string[];
}

export interface WorkItem {
  company: string;
  logo?: string;
  role: string;
  period: string;
  note?: string;
  bullets: string[];
}

export interface TimelineItem {
  year: string;
  title: string;
  place: string;
  lines: string[];
  logo?: string;
  logoUrl?: string;
  logoDescription?: string;
  logoDarkBg?: boolean;
  note?: string;
  isNext?: boolean;
}

export interface Profile {
  name: string;
  title: string;
  homeUrl: string;
  pageTitle: string;
  home: {
    avatar?: string;
    intro: string;
    highlight: string;
  };
  sections: {
    about: string;
    specs: string;
    stack: string;
    projects: string;
    work: string;
    contact: string;
  };
  about: string[];
  specs: SpecItem[];
  stack: StackCategory[];
  projects: ProjectItem[];
  work: WorkItem[];
  timeline: TimelineItem[];
  contact: {
    intro: string;
    formspreeEndpoint: string;
    socials: {
      linkedin: string;
      instagram: string;
      github: string;
    };
  };
}

export const profile: Profile = {
  name: "Abderrahim Ghmouch",
  title: "Full stack developer",
  homeUrl: "/",
  pageTitle: "About",
  home: {
    avatar: "/avatar.png",
    intro:
      "I build fast, thoughtful **web apps** designed to ==feel alive==.",
    highlight: "",
  },
  sections: {
    about: "About Me",
    specs: "The Specs",
    stack: "Tech Stack",
    projects: "Projects",
    work: "Work",
    contact: "Contact",
  },
  about: [
    "I'm a **full stack developer** from Casablanca. I learned to build for the web at ==YouCode==, going from HTML and PHP to React and NestJS.",
    "During my internship at GrandeCharte Inc., I worked on **production web features**.",
    "Outside code, I enjoy [hire me to see what i enjoy]"
  ],
  specs: [
    { label: "Location", value: "Casablanca, Morocco" },
    { label: "Languages", value: "Arabic(native),english,french" },
    { label: "Education", value: "YouCode" },
  ],
  stack: [
    {
      category: "Frontend",
      items: [
        "ReactJs",
        "NextJs",
        "VueJs",
        "tailwindCss",
        "Javascript",
        "typescript",
      ],
    },
    {
      category: "Backend",
      items: ["php", "laravel", "express", "NestJs"],
    },
    {
      category: "Data & Baas",
      items: ["PostgresSQL", "MongoDB", "Mysql","SQLlite"],
    },
    {
      category: "Tools",
      items: ["Git", "github","gitlab","docker"],
    },
  ],
  projects: [
    {
      slug: "project-one",
      title: "Project One",
      description:
        "Short description of what this project does and why you built it.",
      icon: "rocket",
      gradient:
        "linear-gradient(135deg, #1a1a1a 0%, #343434 55%, #121212 100%)",
      about:
        "Replace this with a fuller story about the problem, your approach, and what makes this project interesting.",
      features: ["Key feature one", "Key feature two", "Key feature three"],
      url: "https://example.com",
      year: "2026",
      users: "1,200+",
      tech: ["React", "TypeScript", "Tailwind CSS"],
    },
    {
      slug: "project-two",
      title: "Project Two",
      description:
        "Short description of another product or tool you are proud of shipping.",
      icon: "layers",
      gradient:
        "linear-gradient(135deg, #222222 0%, #444444 55%, #161616 100%)",
      about:
        "Replace this with details about how you designed and shipped this product.",
      features: ["Key feature one", "Key feature two", "Key feature three"],
      url: "https://example.com",
      year: "2025",
      users: "500+",
      tech: ["Next.js", "PostgreSQL", "Node.js"],
    },
    {
      slug: "project-three",
      title: "Project Three",
      description:
        "Short description of a third project, experiment, or open-source library.",
      icon: "sparkles",
      gradient:
        "linear-gradient(135deg, #141414 0%, #2a2a2a 55%, #0c0c0c 100%)",
      about:
        "Replace this with what inspired this project and what you learned while building it.",
      features: ["Key feature one", "Key feature two"],
      url: "",
      year: "2026",
      users: "",
      tech: ["Vue.js", "Laravel", "MongoDB"],
    },
  ],
  work: [
    {
      company: "GrandeCharte.Inc",
      logo: "/logos/grande-charte.png",
      role: "Your Role",
      period: "2026",
      note: "Shipping fast, clean UI every week.",
      bullets: [
        "Describe a **key feature or system** you built and its impact.",
        "Mention technologies, architecture choices, or ==performance wins==.",
        "Include ((collaboration)), mentoring, or delivery highlights.",
      ],
    },
    {
      company: "Previous Company",
      role: "Previous Role",
      period: "2022 — 2024",
      note: "Learned scaling real production apps.",
      bullets: [
        "Describe what you shipped and the problems you solved.",
        "Mention measurable results or team improvements.",
      ],
    },
  ],
  timeline: [
    {
      year: "20XX",
      title: "Bac",
      place: "High School Name",
      lines: [
        "Completed my baccalaureate and started exploring computer science.",
      ],
    },
    {
      year: "20XX — 20XX",
      title: "YouCode 1st year",
      place: "YouCode",
      logo: "/logos/youcode.png",
      logoUrl: "https://youcode.ma",
      logoDescription:
        "Free, hands-on software engineering school in Morocco powered by Simplon and UM6P.",
      logoDarkBg: true,
      lines: [
        "Learned web fundamentals, algorithms, and collaborative project workflows.",
        "Built my first full-stack apps using HTML, CSS, JavaScript, and PHP.",
      ],
    },
    {
      year: "2026",
      title: "Internship",
      place: "GrandeCharte Inc.",
      logo: "/logos/grande-charte.png",
      logoUrl: "https://grandecharte.co/en",
      logoDescription:
        "Software company focused on building modern web products and digital solutions.",
      note: "Shipping fast, clean UI every week.",
      lines: [
        "Built production web features alongside the engineering team.",
        "Focused on clean interfaces, performance, and reliable APIs.",
      ],
    },
    {
      year: "20XX — 20XX",
      title: "YouCode 2nd year",
      place: "YouCode",
      logo: "/logos/youcode.png",
      logoUrl: "https://youcode.ma",
      logoDescription:
        "Free, hands-on software engineering school in Morocco powered by Simplon and UM6P.",
      logoDarkBg: true,
      lines: [
        "Going deeper into modern React, TypeScript, NestJS, and system design.",
      ],
    },
    {
      year: "Next",
      title: "Next",
      place: "Your Team",
      note: "Ready for the next big build.",
      lines: [
        "Looking for my next role where I can ship thoughtful products and grow with a strong team.",
      ],
      isNext: true,
    },
  ],
  contact: {
    intro:
      "Feel free to reach out for **collaborations**, questions, or just to ==say hello==.",
    formspreeEndpoint: "https://formspree.io/f/YOUR_FORM_ID",
    socials: {
      linkedin: "https://www.linkedin.com/in/abderrahim-ghmouch-3a10aa228/",
      instagram: "https://www.instagram.com/",
      github: "https://github.com/abderrahim-ghmouch",
    },
  },
};

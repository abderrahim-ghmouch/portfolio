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
  role: string;
  period: string;
  bullets: string[];
}

export interface Profile {
  name: string;
  title: string;
  homeUrl: string;
  pageTitle: string;
  home: {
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
  contact: {
    intro: string;
    formspreeEndpoint: string;
    socials: {
      linkedin: string;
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
    intro:
      "Replace this short intro with a sentence or two about what you build and what excites you.",
    highlight:
      "Use the navigation pill to explore my projects, story, experience, and contact details.",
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
    "Replace this paragraph with how you got started in software and what drew you to building on the web.",
    "Replace this paragraph with what you have built—products, systems, or projects you are proud of.",
    "Replace this paragraph with your hobbies, interests outside of code, and what you enjoy learning.",
  ],
  specs: [
    { label: "Location", value: "Casablanca,Morocco" },
    { label: "Languages", value: "french,english,arabic,javascript" },
    { label: "Education", value: "self taught" },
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
      items: ["PostgresSQL", "MongoDB", "Item 3"],
    },
    {
      category: "Tools",
      items: ["Item 1", "Item 2", "Item 3"],
    },
  ],
  projects: [
    {
      slug: "project-one",
      title: "Project One",
      description:
        "Short description of what this project does and why you built it.",
      icon: "rocket",
      gradient: "linear-gradient(135deg, #3b261b 0%, #6e3b23 55%, #2a1a14 100%)",
      about:
        "Replace this with a fuller story about the problem, your approach, and what makes this project interesting.",
      features: [
        "Key feature one",
        "Key feature two",
        "Key feature three",
      ],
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
      gradient: "linear-gradient(135deg, #16302b 0%, #24574d 55%, #122421 100%)",
      about:
        "Replace this with details about how you designed and shipped this product.",
      features: [
        "Key feature one",
        "Key feature two",
        "Key feature three",
      ],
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
      gradient: "linear-gradient(135deg, #25203b 0%, #443873 55%, #1b1829 100%)",
      about:
        "Replace this with what inspired this project and what you learned while building it.",
      features: [
        "Key feature one",
        "Key feature two",
      ],
      url: "",
      year: "2024",
      users: "",
      tech: ["Vue.js", "Laravel", "MongoDB"],
    },
  ],
  work: [
    {
      company: "Company Name",
      role: "Your Role",
      period: "2024 — Present",
      bullets: [
        "Describe a key feature or system you built and its impact.",
        "Mention technologies, architecture choices, or performance wins.",
        "Include collaboration, mentoring, or delivery highlights.",
      ],
    },
    {
      company: "Previous Company",
      role: "Previous Role",
      period: "2022 — 2024",
      bullets: [
        "Describe what you shipped and the problems you solved.",
        "Mention measurable results or team improvements.",
      ],
    },
  ],
  contact: {
    intro:
      "Feel free to reach out for collaborations, questions, or just to say hello.",
    formspreeEndpoint: "https://formspree.io/f/YOUR_FORM_ID",
    socials: {
      linkedin: "https://linkedin.com/in/yourusername",
      github: "https://github.com/yourusername",
    },
  },
};

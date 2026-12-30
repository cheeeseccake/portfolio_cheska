export interface Destination {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  image: string;
  imageAlt: string;
  cropBleed?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  channelFocus: string;
  notes?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  context: string;
  technologies: string[];
  liveUrl?: string;
  image: string;
  imageAlt: string;
  artworkCaption: string;
}

/**
 * Optional avatar image path.
 * Replace this empty string with your portrait path (for example: "/images/cheska-avatar.jpg")
 * after adding the image to the public/images directory.
 */
export const AVATAR_IMAGE_SRC = '/assets/aistudio/me_cdaef6b3.jpg';

export const PROFILE = {
  brandTitle: "Cheska's Side Quest",
  greeting: "Hello there, I'm",
  firstName: 'Cheska',
  fullName: 'Maria Cheska Jalotjot',
  roleLine: 'Web Hosting Technical Support · Customer Experience · Web Development',
  shortIntro:
    "I'm a curious problem-solver with experience in customer support, technical support, web hosting, and web development. I enjoy helping people solve problems and creating useful digital experiences.",
  location: 'Bulacan, Philippines',
  email: 'cheska.jalotjot@icloud.com',
  phoneDisplay: '0994 181 3832',
  phoneHref: '+639941813832',
  linkedin: 'https://linkedin.com/in/maria-cheska-j-213805202',
  github: 'https://github.com/cheeeseccake',
};

export const HERO_LANDSCAPE_SRC = '/src/assets/images/hero_storybook_landscape_1798472118429.jpg';

export const DESTINATIONS: Destination[] = [
  {
    id: 'about',
    number: '01',
    title: 'The First Steps',
    subtitle: 'About Me',
    summary: 'Background, coursework, and approach to work.',
    image: '/src/assets/images/chapter_first_steps_1798472118005.jpg',
    imageAlt: 'Illustrated meadow path with cream stepping stones and wildflowers',
    cropBleed: true,
  },
  {
    id: 'experience',
    number: '02',
    title: 'The Support Trail',
    subtitle: 'Professional Experience',
    summary: 'Customer and technical support journey since 2017.',
    image: '/src/assets/images/chapter_support_trail_1798472118083.jpg',
    imageAlt: 'Illustrated winding trail across sage green hills with a wooden signpost',
    cropBleed: true,
  },
  {
    id: 'skills',
    number: '03',
    title: "The Builder's Bridge",
    subtitle: 'Technical Skills',
    summary: 'Web development tools and support strengths.',
    image: '/src/assets/images/chapter_builders_bridge_1798472117033.jpg',
    imageAlt: 'Illustrated wooden footbridge over a gentle pastel blue stream',
    cropBleed: false,
  },
  {
    id: 'projects',
    number: '04',
    title: 'The Project Peaks',
    subtitle: 'Projects & Work',
    summary: 'Web-based systems built for human resources.',
    image: '/src/assets/images/chapter_project_peaks_1798472119709.jpg',
    imageAlt: 'Illustrated layered sage green mountain peaks beneath a peach horizon',
    cropBleed: true,
  },
  {
    id: 'contact',
    number: '05',
    title: 'The Next Portal',
    subtitle: 'Contact Me',
    summary: 'Get in touch for roles and collaboration.',
    image: '/src/assets/images/chapter_next_portal_1798472119723.jpg',
    imageAlt: 'Illustrated open arched wooden garden gate draped with peach blossoms',
    cropBleed: false,
  },
];

export const ABOUT_CONTENT = {
  intro:
    "I'm Maria Cheska Jalotjot, a support specialist and aspiring web developer based in Bulacan, Philippines. Over the years, I've built a steady foundation in helping people navigate technical questions, billing concerns, and everyday digital hurdles across chat, phone, and email.",
  approach:
    'I approach every conversation and every line of code with patience, curiosity, and attention to clarity. Whether I am troubleshooting a hosting issue or structuring a web interface, my goal is to make complex steps feel straightforward and welcoming.',
  interests:
    "I'm drawn to roles that sit at the intersection of people and technology — web hosting technical support, customer experience, web development, and building practical tools that solve real, day-to-day problems.",
  education: {
    institution: 'Bestlink College of the Philippines',
    program: 'Bachelor of Science in Information Systems',
    detail: 'Currently a 4th year college student.',
  },
  highlights: [
    {
      title: 'People-first clarity',
      description: 'Listening carefully and translating technical details into calm, actionable steps.',
    },
    {
      title: 'Structured troubleshooting',
      description: 'Isolating issues methodically, documenting steps, and knowing when to escalate.',
    },
    {
      title: 'Practical web building',
      description: 'Using HTML, CSS, JavaScript, PHP, and relational databases to craft useful systems.',
    },
  ],
};

export const SUPPORT_FOCUS_AREAS = [
  'Customer communication',
  'Technical troubleshooting',
  'Account management',
  'Billing and payment assistance',
  'Escalation handling',
  'Chat, phone, and email support',
  'Customer experience',
];

export const EXPERIENCE_LIST: ExperienceItem[] = [
  {
    id: 'concentrix-newfold-current',
    role: 'Web Hosting Technical Support',
    company: 'Concentrix Philippines — Newfold Account',
    period: 'Current',
    channelFocus: 'Web hosting technical support · Technical troubleshooting · Customer experience',
  },
  {
    id: 'iqor-2024',
    role: 'Customer Service Representative',
    company: 'iQor Philippines',
    period: 'August 2024 – January 2025',
    channelFocus: 'Customer service · Account management · Billing & payment assistance',
  },
  {
    id: 'concentrix-2022',
    role: 'Chat Support Representative (Seasonal)',
    company: 'Concentrix Philippines',
    period: 'February 2022 – May 2022',
    channelFocus: 'Chat support · Customer communication · Issue resolution',
  },
  {
    id: 'iqor-2019',
    role: 'Technical Support Representative',
    company: 'iQor Philippines',
    period: 'June 2019 – November 2020',
    channelFocus: 'Technical troubleshooting · Escalation handling · Phone & email support',
  },
  {
    id: 'ttec-2018',
    role: 'Customer Service Representative (Seasonal)',
    company: 'TTEC Philippines',
    period: 'October 2018 – January 2019',
    channelFocus: 'Customer experience · Account inquiries · Seasonal support',
  },
  {
    id: 'alorica-2017',
    role: 'Customer Support Representative',
    company: 'Alorica Philippines',
    period: 'May 2017 – December 2018',
    channelFocus: 'Customer support · Billing inquiries · Clear communication',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    subtitle: 'Interfaces, layout & interactivity',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap', 'Next.js'],
  },
  {
    id: 'backend',
    title: 'Backend',
    subtitle: 'Server-side logic & databases',
    skills: ['PHP', 'MySQL', 'MariaDB'],
  },
  {
    id: 'other',
    title: 'Support & Operations',
    subtitle: 'People, hosting & documentation',
    skills: [
      'Technical troubleshooting',
      'Web hosting support',
      'Customer service',
      'Account management',
      'Billing and payment support',
      'Issue escalation',
      'Technical documentation',
    ],
  },
];

export const PROJECTS_LIST: ProjectItem[] = [
  {
    id: 'bcp-hrms-legal',
    number: '01',
    title: 'BCP HRMS — Legal and Compliance Management System',
    category: 'Web Application · HRMS Module',
    description:
      'A web-based legal and compliance management module integrated into the Bestlink College of the Philippines Human Resource Management System.',
    context:
      'Built as part of the broader BCP Human Resource Management System environment using core web technologies and relational database storage.',
    technologies: ['PHP', 'MySQL/MariaDB', 'JavaScript', 'HTML', 'CSS', 'Bootstrap'],
    liveUrl: 'https://legal.bcp-hrms.com/',
    image: '/src/assets/images/project_legal_compliance_1798473870075.jpg',
    imageAlt:
      'Watercolor desk illustration with an antique brass balance scale, ribbon-tied cream policy folders, magnifying glass, and laptop representing the Legal and Compliance Management System',
    artworkCaption: 'Illustrated concept artwork — Legal & Compliance Module',
  },
  {
    id: 'bcp-hrms-clinic',
    number: '02',
    title: 'Employee Health and Clinic Management System',
    category: 'Web Application · HRMS Module',
    description:
      'A clinic management module developed as part of the BCP HRMS environment.',
    context:
      'Created within the Bestlink College of the Philippines Human Resource Management System stack to support clinic-related web workflows.',
    technologies: ['PHP', 'MySQL/MariaDB', 'JavaScript', 'HTML', 'CSS', 'Bootstrap'],
    image: '/src/assets/images/project_health_clinic_1798473872855.jpg',
    imageAlt:
      'Watercolor desk illustration with a sage-green stethoscope, cream clinic folio with a soft peach cross, wooden clipboard, chamomile jar, teacup, and laptop representing the Employee Health and Clinic Management System',
    artworkCaption: 'Illustrated concept artwork — Health & Clinic Module',
    liveUrl: 'https://legal.bcp-hrms.com/modules/clinic/index.php',
  },
  {
    id: 'weatherify',
    number: '03',
    title: 'Weatherify',
    category: 'Web Application · Weather Dashboard',
    description:
      'A weather application that provides real-time forecasts and conditions.',
    context:
      'A standalone weather dashboard built with modern frontend tooling and deployed on Vercel.',
    technologies: ['React', 'TypeScript', 'Vercel'],
    liveUrl: 'https://weatherify-xi.vercel.app/',
    image: '/src/assets/images/54060f7e-1d32-44e7-9116-5fb54248b496.webp',
    imageAlt:
      'Weatherify dashboard illustration representing real-time weather forecast application',
    artworkCaption: 'Illustrated concept artwork — Weatherify',
  },
  {
    id: 'pearl-quest',
    number: '04',
    title: 'Pearl Quest',
    category: 'Web Application · Milk Tea Management System',
    description:
      'A web-based management platform designed to streamline milk tea business operations through centralized product, inventory, order, and customer management.',
    context:
      'Core areas include staff authentication, product management, inventory management, order management, customer management, and business operations — an organized staff workspace that supports daily business activities and helps improve operational efficiency.',
    technologies: ['Staff Authentication', 'Product Management', 'Inventory Management', 'Order Management', 'Customer Management', 'Business Operations'],
    liveUrl: 'https://pearl-quest-chi.vercel.app/login',
    image: '/src/assets/images/e0f154ec-1f6a-4eb7-850f-074df6550b3e.webp',
    imageAlt:
      'Pearl Quest milk tea management system interface representing centralized business operations',
    artworkCaption: 'Illustrated concept artwork — Pearl Quest Milk Tea Management System',
  },
  {
    id: 'plot-twist-novel',
    number: '05',
    title: 'Plot Twist Novel',
    category: 'Web Application · AI Story Platform',
    description:
      'An AI-powered interactive storytelling platform that generates dynamic plot twists and narrative choices.',
    context:
      'A creative web application built on AI studio tooling, letting users co-write stories with branching plot developments and unexpected narrative turns.',
    technologies: ['AI Studio', 'React', 'TypeScript', 'Vercel'],
    liveUrl: 'https://remix-plot-twist-4688.ai.studio/',
    image: '/src/assets/images/plot-twist.webp',
    imageAlt:
      'Plot Twist Novel interface representing AI-driven interactive storytelling platform',
    artworkCaption: 'Illustrated concept artwork — Plot Twist Novel',
  },
  {
    id: 'thesismate',
    number: '06',
    title: 'ThesisMate',
    category: 'Web Application · Thesis Management',
    description:
      'A thesis management system that helps students organize research, track progress, and collaborate with advisors.',
    context:
      'A web-based platform built to streamline the thesis writing process, from proposal to final defense, with milestone tracking and document management.',
    technologies: ['React', 'TypeScript', 'Vercel'],
    liveUrl: 'https://thesismate-ten.vercel.app/',
    image: '/src/assets/images/thesis-mate.webp',
    imageAlt:
      'ThesisMate interface representing thesis management and research tracking platform',
    artworkCaption: 'Illustrated concept artwork — ThesisMate',
  },
  {
    id: 'kalinga-one',
    number: '07',
    title: 'Kalinga One',
    category: 'Web Application · Community Platform',
    description:
      'A community-driven web platform connecting users through shared interests and local events.',
    context:
      'A full-stack web application built to foster community engagement, featuring user profiles, event scheduling, and discussion forums.',
    technologies: ['React', 'TypeScript', 'Vercel'],
    liveUrl: 'https://kalinga-one.vercel.app/',
    image: '/src/assets/images/kalinga-one.webp',
    imageAlt:
      'Kalinga One interface representing community-driven web platform',
    artworkCaption: 'Illustrated concept artwork — Kalinga One',
  },
];

// ---------------------------------------------------------------------
// Single source of truth for the portfolio's static content.
// All facts come from the previous portfolio (dheeerajpatil.github.io/portfolio).
// Edit this file to update the site; nothing here should be invented.
// ---------------------------------------------------------------------

export const profile = {
  name: 'Dheeraj Kumar',
  shortName: 'Dheeraj',
  titles: ['Frontend Developer', 'Web Designer', 'UI/UX Designer', 'Frontend Engineer'],
  years: '10+',
  location: 'Yamuna Nagar, Haryana, India',
  email: 'dheeerajpatil@gmail.com',
  phones: ['+91 80542 51533', '+91 99918 95384'],
  availability: 'Available for freelance, contract and remote work',
  /**
   * Path to your résumé inside /public (e.g. 'resume/dheeraj-kumar-resume.pdf').
   * Leave as null to hide the "Download résumé" buttons until the file exists.
   */
  resumePath: null as string | null,
};

export const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dheeraj-patil-73a80151/' },
  { label: 'GitHub', href: 'https://github.com/dheeerajpatil' },
  { label: 'X / Twitter', href: 'https://x.com/PatilDheeeraj' },
  { label: 'Instagram', href: 'https://www.instagram.com/dheerajzope/' },
  { label: 'Facebook', href: 'https://www.facebook.com/dheeraj.patil.1293/' },
];

export const about = {
  lead:
    'I design and build websites that look considered, load fast and are easy for the people who run them.',
  paragraphs: [
    'I’m a web designer and frontend developer with more than ten years of experience creating modern, responsive websites for businesses across healthcare, education, engineering, wellness, professional services and e-commerce.',
    'My work sits where design meets code. I shape interfaces and prototypes in Figma, then turn them into pixel-accurate, responsive builds with HTML, CSS, JavaScript and React, or into flexible, client-editable sites with WordPress, Elementor and Webflow.',
    'Today I work independently on freelance and contract projects, helping businesses launch new websites and improve the ones they already have.',
  ],
  principles: [
    {
      title: 'Design and code, one person',
      text: 'The same person who designs the interface builds it, so details survive the hand-off from Figma to the browser.',
    },
    {
      title: 'Responsive by default',
      text: 'Every layout is planned for phones, tablets and large screens from the first sketch, not patched afterwards.',
    },
    {
      title: 'Built to be maintained',
      text: 'Clean, semantic markup and sensible CMS setups mean clients can update their own content without breaking the design.',
    },
    {
      title: 'Clear communication',
      text: 'Regular updates, honest timelines and straightforward answers, whether we share a timezone or not.',
    },
  ],
};

export type Experience = {
  period: string;
  role: string;
  company: string;
  location?: string;
  description: string;
  current?: boolean;
};

export const experience: Experience[] = [
  {
    period: '2024 — Present',
    role: 'Freelance Web Designer & Frontend Developer',
    company: 'Independent',
    location: 'Remote',
    description:
      'Working independently on freelance and contract projects: responsive websites, UI development, WordPress solutions and custom frontend development for clients.',
    current: true,
  },
  {
    period: '2022 — 2023',
    role: 'Senior Web Designer',
    company: 'Bransonify',
    location: 'Boston, MA, USA',
    description: 'Bransonify is a global brand marketing agency based in Boston, Massachusetts.',
  },
  {
    period: '2020 — 2022',
    role: 'Senior Web Designer',
    company: 'Arora Technologies',
    location: 'Yamuna Nagar, Haryana',
    description:
      'Arora Technologies is an IT services provider focused on building highly scalable businesses.',
  },
  {
    period: '2017 — 2019',
    role: 'Senior Web Developer',
    company: 'Bikham',
    location: 'Mohali, Punjab',
    description:
      'Bikham provides end-to-end solutions across healthcare, finance and accounting, technology, and educational learning and training.',
  },
  {
    period: '2015 — 2017',
    role: 'Trainer',
    company: 'Spark Idea Interactive Pvt Ltd',
    location: 'Mohali, Punjab',
    description: 'An IT services company based in Mohali, Punjab.',
  },
];

export const skillGroups = [
  {
    title: 'Frontend Development',
    items: ['HTML5 & semantic markup', 'CSS3', 'SCSS', 'Tailwind CSS', 'Bootstrap', 'jQuery'],
  },
  {
    title: 'JavaScript & Frameworks',
    items: ['JavaScript (ES6+)', 'React.js', 'React Native basics', 'Git & GitHub'],
  },
  {
    title: 'CMS & Website Builders',
    items: ['WordPress', 'Elementor', 'Webflow', 'Squarespace', 'Theme & plugin customisation'],
  },
  {
    title: 'UI/UX & Design Tools',
    items: ['Figma', 'Wireframing & prototyping', 'Adobe Photoshop', 'Adobe Illustrator', 'Print & flyer design'],
  },
  {
    title: 'Responsive Development',
    items: ['Mobile-first layouts', 'Cross-browser testing', 'Figma to HTML conversion', 'Pixel-accurate builds'],
  },
  {
    title: 'Performance & Optimisation',
    items: ['Website speed optimisation', 'Image & asset optimisation', 'Clean, maintainable code', 'On-page SEO basics'],
  },
];

export const services = [
  {
    title: 'Custom Website Design & Development',
    text: 'Bespoke websites designed around your brand and built from scratch, with no template look.',
    deliverables: ['Design in Figma', 'Hand-coded responsive build', 'Launch support'],
    tech: ['Figma', 'HTML/CSS', 'JavaScript', 'React'],
  },
  {
    title: 'Figma to HTML Conversion',
    text: 'Your designs turned into clean, pixel-accurate, responsive code that matches the file.',
    deliverables: ['Semantic HTML', 'Responsive CSS / Tailwind', 'Cross-browser QA'],
    tech: ['HTML5', 'CSS3', 'Tailwind', 'Bootstrap'],
  },
  {
    title: 'WordPress & Elementor Websites',
    text: 'Flexible business websites your team can edit with confidence, without calling a developer.',
    deliverables: ['Theme setup & customisation', 'Elementor page builds', 'Editor hand-over'],
    tech: ['WordPress', 'Elementor', 'PHP themes'],
  },
  {
    title: 'Landing Page Design',
    text: 'Focused, conversion-minded pages for products, launches and marketing campaigns.',
    deliverables: ['Copy-led layout', 'Responsive build', 'Form & analytics hook-up'],
    tech: ['Figma', 'Webflow', 'WordPress', 'HTML'],
  },
  {
    title: 'UI/UX Design',
    text: 'Wireframes, interactive prototypes and polished interfaces that make products easier to use.',
    deliverables: ['User flows & wireframes', 'High-fidelity UI', 'Clickable prototype'],
    tech: ['Figma', 'Photoshop', 'Illustrator'],
  },
  {
    title: 'Website Redesign',
    text: 'Modernising existing sites with better layouts, consistent visuals and responsive behaviour.',
    deliverables: ['Audit of the current site', 'Refreshed design', 'Rebuild or migration'],
    tech: ['WordPress', 'Webflow', 'Squarespace', 'HTML/CSS'],
  },
  {
    title: 'Responsive Development',
    text: 'Making new or existing websites work beautifully on every screen size and device.',
    deliverables: ['Mobile-first CSS', 'Device testing', 'Layout fixes'],
    tech: ['CSS3', 'SCSS', 'Bootstrap', 'Tailwind'],
  },
  {
    title: 'Performance Optimisation',
    text: 'Faster pages through leaner code, optimised images and sensible asset loading.',
    deliverables: ['Speed audit', 'Asset & image optimisation', 'Before / after report'],
    tech: ['Lighthouse', 'WordPress', 'JavaScript'],
  },
];

export const processSteps = [
  {
    n: '01',
    title: 'Discover & Understand',
    text: 'We talk through your goals, audience, content and timeline. I ask questions until the brief is clear and the scope is agreed.',
  },
  {
    n: '02',
    title: 'Plan & Design',
    text: 'Sitemap, wireframes and visual design in Figma. You review real layouts before a single line of production code is written.',
  },
  {
    n: '03',
    title: 'Develop & Test',
    text: 'A responsive, accessible build, checked across browsers and devices, with staging links so you can follow progress.',
  },
  {
    n: '04',
    title: 'Launch & Support',
    text: 'Go-live, final checks and a hand-over so you can manage content yourself, with support available afterwards.',
  },
];

export type Testimonial = { quote: string; name: string; role?: string; company?: string };

/**
 * Add real client feedback here. The section stays hidden while this is empty,
 * so nothing fabricated is ever published.
 */
export const testimonials: Testimonial[] = [];

export const faqs = [
  {
    q: 'How much experience do you have?',
    a: 'More than ten years in web design and frontend development, working for agencies and IT companies in India and the US, and now independently with clients on freelance and contract projects.',
  },
  {
    q: 'What kind of projects do you take on?',
    a: 'Custom websites, WordPress and Elementor builds, Figma to HTML conversions, landing pages, UI/UX design, redesigns and performance improvements. If your project sits close to these, get in touch and we can talk it through.',
  },
  {
    q: 'How long does a typical website take?',
    a: 'It depends on scope. A focused landing page is usually much quicker than a multi-page website with custom design. You’ll get a timeline with milestones once we’ve agreed the brief.',
  },
  {
    q: 'Which technologies do you work with?',
    a: 'HTML5, CSS3, SCSS, JavaScript, React, Tailwind CSS and Bootstrap for frontend; WordPress, Elementor, Webflow and Squarespace for CMS-driven sites; Figma, Photoshop and Illustrator for design.',
  },
  {
    q: 'Are you available for freelance or long-term work?',
    a: 'Yes. I’m open to freelance projects, part-time and contract roles, and long-term development collaborations with agencies and businesses.',
  },
  {
    q: 'Can you work with clients outside India?',
    a: 'Yes. I work remotely and have worked with a US-based agency. We can agree on communication tools and overlapping hours that suit your timezone.',
  },
  {
    q: 'Can I update the website myself after launch?',
    a: 'For WordPress, Elementor and Webflow projects, yes. I set things up so you can edit pages and content safely, and I walk you through it at hand-over.',
  },
];

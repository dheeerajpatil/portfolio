// ---------------------------------------------------------------------
// Projects and case studies.
//
// Only details published on the previous portfolio (or visible in the
// project screenshots) are filled in. Every case-study field below
// `role` is optional: a section renders only when it has content, so
// you can enrich a project later (challenge, approach, outcome, extra
// screenshots) without touching any component.
// ---------------------------------------------------------------------

export type ProjectImage = { src: string; alt: string; kind?: 'desktop' | 'mobile' | 'print' };

export type Project = {
  slug: string;
  name: string;
  client: string;
  tagline: string;
  category: 'WordPress' | 'Frontend' | 'UI/UX' | 'Print Design';
  type: string; // e.g. "Corporate website"
  industry: string;
  year?: string;
  summary: string; // one or two sentences for cards
  role: string;
  responsibilities: string[];
  tech: string[];
  cover?: ProjectImage; // optional: a typographic placeholder is shown when missing
  coverAlt?: string; // accessible label for the placeholder cover
  gallery?: ProjectImage[];
  links?: { label: string; href: string }[];
  featured?: boolean;
  tags?: string[]; // shown on the case study page
  seo?: { title: string; description: string }; // overrides the default case-study title/description
  // Optional long-form case-study sections:
  overview?: string; // replaces the summary in the case study's Overview section
  galleryTitle?: string; // heading shown above the gallery
  background?: string;
  objective?: string;
  challenge?: string;
  designApproach?: string;
  developmentApproach?: string;
  features?: string[];
  outcome?: string;
};

const img = (file: string) => `images/work/${file}`;

export const projects: Project[] = [
  {
    slug: 'art-of-living-bangalore-ashram',
    name: 'Bangalore Ashram',
    client: 'The Art of Living International Center, Bengaluru',
    tagline: 'A welcoming digital front door to a 250-acre international center.',
    category: 'WordPress',
    type: 'Organisation website',
    industry: 'Wellness & spirituality',
    summary:
      'Design and WordPress development for the Art of Living International Center in Bengaluru, presenting its programmes, places and visitor experiences, including campus bus tours.',
    role: 'Design and development in WordPress',
    responsibilities: ['Website design', 'WordPress theme development', 'Responsive implementation'],
    tech: ['WordPress', 'HTML5', 'CSS3', 'JavaScript'],
    cover: { src: img('bangalore-ashram.jpg'), alt: 'Bangalore Ashram website homepage', kind: 'desktop' },
    links: [{ label: 'bangaloreashram.org', href: 'https://bangaloreashram.org/' }],
    featured: true,
    background:
      'Spread over 250 acres, the Art of Living International Center welcomes visitors for programmes, retreats and guided experiences such as campus bus tours. The website introduces the center and helps visitors explore what it offers before they arrive.',
  },
  {
    slug: 'flextride',
    name: 'Flextride',
    client: 'Flextride',
    tagline: 'Precision engineering for embedded, real-time and wireless systems.',
    category: 'WordPress',
    type: 'Corporate website',
    industry: 'Engineering & technology',
    summary:
      'WordPress website for an engineering-driven company specialising in embedded systems and advanced wireless solutions, built with Elementor and fully responsive.',
    role: 'WordPress website design, development, Elementor and responsive setup',
    responsibilities: ['Website design', 'WordPress development', 'Elementor page builds', 'Responsive setup'],
    tech: ['WordPress', 'Elementor', 'CSS3', 'Responsive design'],
    cover: { src: img('flextride.png'), alt: 'Flextride website homepage with hero and core offerings', kind: 'desktop' },
    links: [{ label: 'flextride.com', href: 'https://flextride.com/' }],
    featured: true,
    background:
      'Flextride’s team brings over two decades of collective experience delivering production-grade solutions across industrial automation, transportation systems, secure communications and wireless domains, with a focus on reliability, performance and innovation.',
    objective:
      'Present highly technical services (embedded product development, hardware bring-up, train control systems, SDR-based wireless communication) in a way that is clear and credible to prospective clients.',
  },
  {
    slug: 'bulletproof-naturals',
    name: 'Bulletproof Naturals',
    client: 'Bulletproof Naturals, Miami, Florida',
    tagline: 'A product-led site for a herbal supplement brand.',
    category: 'Frontend',
    type: 'E-commerce / product website',
    industry: 'Health & supplements',
    summary:
      'Frontend design and development in React with Tailwind CSS for a Miami-based herbal supplement brand.',
    role: 'Frontend design, React with Tailwind CSS',
    responsibilities: ['Frontend design', 'React component development', 'Tailwind CSS styling'],
    tech: ['React', 'Tailwind CSS', 'JavaScript'],
    cover: { src: img('bulletproof-naturals.jpg'), alt: 'Bulletproof Naturals website', kind: 'desktop' },
    links: [{ label: 'bulletproofnaturals.com', href: 'https://bulletproofnaturals.com/' }],
    featured: true,
    background:
      'Bulletproof Naturals makes a herbal supplement that combines natural ingredients aimed at supporting overall well-being.',
  },
  {
    slug: 'peloton-group',
    name: 'Peloton Group',
    client: 'Peloton',
    tagline: 'Start transforming your business today.',
    category: 'WordPress',
    type: 'Corporate website',
    industry: 'Professional services',
    summary:
      'UI/UX design and responsive WordPress build with Elementor for a professional services firm focused on digital transformation.',
    role: 'UI/UX design and responsiveness in WordPress with Elementor',
    responsibilities: ['UI/UX design', 'Elementor page builds', 'Responsive optimisation'],
    tech: ['WordPress', 'Elementor', 'Figma', 'CSS3'],
    cover: { src: img('peloton-group.jpg'), alt: 'Peloton Group website', kind: 'desktop' },
    links: [{ label: 'pelotongroup.com', href: 'https://www.pelotongroup.com/' }],
    featured: true,
    background:
      'Peloton is a professional services firm that helps clients modernise business processes with integrated cloud-based applications and analytics, and realise the value of digital transformation.',
  },
  {
    slug: 'kajaria-ceramics-website-development',
    name: 'Kajaria Ceramics – Website Development',
    client: 'Kajaria Ceramics',
    tagline: 'Client-provided Figma designs, built into a complete responsive website frontend.',
    category: 'Frontend',
    type: 'Corporate website',
    industry: 'Tiles & building materials',
    summary:
      'Figma-to-HTML frontend development for a leading Indian tiles brand, built from scratch using HTML, CSS, Bootstrap and JavaScript.',
    role: 'Frontend Developer',
    responsibilities: [
      'Figma-to-HTML implementation',
      'Complete frontend development',
      'Bootstrap-based responsive layouts',
      'Custom CSS styling',
      'JavaScript interactions',
      'Cross-device frontend adjustments',
    ],
    tech: ['HTML5', 'CSS3', 'Bootstrap', 'JavaScript', 'Figma'],
    tags: ['HTML5', 'CSS3', 'Bootstrap', 'JavaScript', 'Figma to HTML', 'Frontend Development'],
    links: [{ label: 'kajariaceramics.com', href: 'https://www.kajariaceramics.com/' }],
    featured: true,
    seo: {
      title: 'Kajaria Ceramics Website Development | Frontend Project',
      description:
        'Explore the Kajaria Ceramics website frontend project, developed from Figma designs using HTML, CSS, Bootstrap and JavaScript.',
    },
    // Frontend development only: the UI/UX design was supplied by the client in Figma.
    coverAlt: 'Kajaria Ceramics website frontend development project preview.',
    // Screenshots: add your own captures of the build (desktop + mobile) to public/images/work/ and uncomment.
    // Until then a typographic cover is shown. Avoid images with the client's logo or campaign
    // photography unless you have permission to use them.
    // cover: { src: img('kajaria-ceramics-desktop.jpg'), alt: 'Kajaria Ceramics website frontend development project preview.', kind: 'desktop' },
    // gallery: [{ src: img('kajaria-ceramics-mobile.jpg'), alt: 'Kajaria Ceramics website frontend development project preview: mobile layout.', kind: 'mobile' }],
    // galleryTitle: 'Website preview',
    overview:
      'Developed a complete responsive website frontend for Kajaria Ceramics by translating client-provided Figma designs into structured HTML layouts. Focused on accurate design implementation, reusable components, responsive layouts and consistent visual presentation.',
    developmentApproach:
      'The process started with studying the Figma layouts, identifying reusable components and structuring the pages. Each section was then built with HTML, CSS, Bootstrap and JavaScript, followed by responsive adjustments for desktop, tablet and mobile, and frontend testing.',
  },
  {
    slug: 'tuilly',
    name: 'Tuilly',
    client: 'Tuilly',
    tagline: 'The world’s largest community for plant lovers.',
    category: 'UI/UX',
    type: 'Community platform website',
    industry: 'Community & lifestyle',
    summary:
      'UI/UX design and responsive WordPress build with Bootstrap for a community where plant lovers learn, engage and transact with each other.',
    role: 'UI/UX design and responsiveness in WordPress with Bootstrap',
    responsibilities: ['UI/UX design', 'WordPress implementation', 'Responsive Bootstrap layouts'],
    tech: ['WordPress', 'Bootstrap', 'Figma', 'CSS3'],
    cover: { src: img('tuilly.jpg'), alt: 'Tuilly website homepage: community for plant lovers', kind: 'desktop' },
    links: [{ label: 'tuilly.com', href: 'https://www.tuilly.com/' }],
  },
  {
    slug: 'bikham',
    name: 'Bikham',
    client: 'Bikham: Healthcare & Academia',
    tagline: 'Healthcare | Education',
    category: 'UI/UX',
    type: 'Corporate websites',
    industry: 'Healthcare & education',
    summary:
      'UI/UX design and Bootstrap development for Bikham, a multinational professional services company working across healthcare, technology, education and finance.',
    role: 'UI/UX design and development using Bootstrap',
    responsibilities: ['UI/UX design', 'Bootstrap development', 'Multi-brand websites'],
    tech: ['Bootstrap', 'HTML5', 'CSS3', 'jQuery'],
    cover: { src: img('bikham.jpg'), alt: 'Bikham Healthcare website', kind: 'desktop' },
    links: [
      { label: 'bikham.com', href: 'https://www.bikham.com/' },
      { label: 'bikhamhealthcare.com', href: 'https://www.bikhamhealthcare.com/' },
      { label: 'bikhamacademia.com', href: 'https://www.bikhamacademia.com/' },
    ],
    background:
      'Bikham provides services from revenue cycle management to financial services, education management and IT solutions, and describes itself as a go-to provider for over 18 years.',
  },
  {
    slug: 'mr-small-business-expert',
    name: 'Mr. Small Business Expert',
    client: 'Mr. Small Business Expert',
    tagline: 'The one-stop shop for accounting and tax needs.',
    category: 'Frontend',
    type: 'Business website',
    industry: 'Accounting & tax',
    summary:
      'UI/UX design and Bootstrap development for an accounting and tax services website.',
    role: 'UI/UX design and development using Bootstrap',
    responsibilities: ['UI/UX design', 'Bootstrap development', 'Contact form'],
    tech: ['Bootstrap', 'HTML5', 'CSS3'],
    cover: { src: img('mr-small-business-expert.jpg'), alt: 'Mr. Small Business Expert website', kind: 'desktop' },
    links: [{ label: 'mrsmallbusinessexpert.com', href: 'http://mrsmallbusinessexpert.com/' }],
    features: [
      'Homepage hero with a strong visual background',
      'Services presented with clear, icon-led blocks',
      'About section introducing the business',
      'Contact section with an enquiry form',
    ],
  },
  {
    slug: 'wedolaundry-print',
    name: 'WeDoLaundry Print Collateral',
    client: 'WeDoLaundry',
    tagline: 'Pick-up & delivery service: tri-fold brochure and promotional flyer.',
    category: 'Print Design',
    type: 'Print design',
    industry: 'Laundry & dry-cleaning services',
    summary:
      'A tri-fold brochure and a partner promotion flyer for an on-demand laundry and dry-cleaning pick-up and delivery service.',
    role: 'UI design: Adobe Illustrator and Photoshop',
    responsibilities: ['Layout design', 'Iconography', 'Print-ready artwork'],
    tech: ['Adobe Illustrator', 'Adobe Photoshop'],
    cover: { src: img('wedolaundry-trifold.jpg'), alt: 'WeDoLaundry tri-fold brochure', kind: 'print' },
    gallery: [
      { src: img('flyer-design.jpg'), alt: 'WeDoLaundry and Tribe partner promotion flyer', kind: 'print' },
    ],
  },
];

export const projectCategories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

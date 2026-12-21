import { z } from 'zod';

// ─── CMS Content Schemas ──────────────────────────────────────────────────────

const heroSchema = z.object({
  visible: z.boolean().default(true).optional(),
  title1: z.string().max(200),
  title2: z.string().max(200),
  subtitle: z.string().max(1000),
  video: z.string().max(500),
  button1: z.string().max(100).optional(),
  button1Link: z.string().max(500).optional(),
  button2: z.string().max(100).optional(),
  button2Link: z.string().max(500).optional(),
});

const missionSchema = z.object({
  visible: z.boolean().default(true).optional(),
  text: z.string().max(2000),
  button1: z.string().max(100).optional(),
  button1Link: z.string().max(500).optional(),
  button2: z.string().max(100).optional(),
  button2Link: z.string().max(500).optional(),
});

const cardSchema = z.object({
  id: z.string(),
  title: z.string().max(200),
  description: z.string().max(500),
  icon: z.string().max(50),
});

const aboutSchema = z.object({
  visible: z.boolean().default(true).optional(),
  title1: z.string().max(200),
  title2: z.string().max(200),
  description: z.string().max(2000),
  button: z.string().max(100),
  buttonLink: z.string().max(500).optional(),
  cards: z.array(cardSchema),
  image: z.string().max(500).optional(),
});

// ─── Shared sub-schemas for CMS pages ─────────────────────────────────────────

const pageHeroSchema = z.object({
  label: z.string().max(100),
  title1: z.string().max(300),
  title2: z.string().max(300),
  subtitle: z.string().max(3000),
});

const aboutStatSchema = z.object({
  id: z.string(),
  label: z.string().max(50),
  value: z.string().max(50),
  description: z.string().max(300),
});

const aboutMilestoneSchema = z.object({
  id: z.string(),
  date: z.string().max(50),
  text: z.string().max(1000),
});

// /about page (incl. #vision anchor section)
const aboutPageSchema = z.object({
  visible: z.boolean().default(true).optional(),
  hero: pageHeroSchema,
  definition: z.object({
    word: z.string().max(100),
    meaning: z.string().max(300),
    description: z.string().max(3000),
  }),
  stats: z.array(aboutStatSchema),
  history: z.object({
    label: z.string().max(100),
    title: z.string().max(300),
    paragraphs: z.array(z.string().max(3000)),
    milestones: z.array(aboutMilestoneSchema),
  }),
  philosophy: z.object({
    label: z.string().max(100),
    title: z.string().max(300),
    text: z.string().max(3000),
  }),
  vision: z.object({
    label: z.string().max(100),
    title: z.string().max(300),
    text: z.string().max(3000),
    button: z.string().max(100).optional(),
    buttonLink: z.string().max(500).optional(),
    button2: z.string().max(100).optional(),
    button2Link: z.string().max(500).optional(),
  }),
});

const blockSchema = z.object({
  id: z.string(),
  number: z.string().max(10),
  name: z.string().max(200),
  status: z.string().max(100),
  description: z.string().max(1000),
  details: z.string().max(500),
  // Optional extras kept for backwards compatibility with older data
  location: z.string().max(200).optional(),
  mapsLink: z.string().max(500).optional(),
  participation: z.array(z.object({ name: z.string().max(200), percentage: z.string().max(20) })).optional(),
  note: z.string().max(1000).optional(),
});

const explorationSchema = z.object({
  visible: z.boolean().default(true).optional(),
  title: z.string().max(500),
  description: z.string().max(2000),
  button: z.string().max(100),
  buttonLink: z.string().max(500).optional(),
  image: z.string().max(500).optional(),
  overlayBadge: z.string().max(100).optional(),
  overlayTitle: z.string().max(200).optional(),
  overlayText: z.string().max(500).optional(),
  blocks: z.array(blockSchema),
});

// /assets page
const assetStatSchema = z.object({
  id: z.string(),
  value: z.string().max(50),
  label: z.string().max(100),
});

const assetBlockSchema = z.object({
  id: z.string(),
  name: z.string().max(200),
  location: z.string().max(200),
  color: z.string().max(20).optional(),
  description: z.string().max(8000),
  highlights: z.array(z.string().max(1000)),
  participation: z.array(z.object({
    name: z.string().max(200),
    percentage: z.string().max(20),
  })),
  note: z.string().max(1000).optional(),
  mapsLink: z.string().max(500).optional(),
});

const assetsPageSchema = z.object({
  visible: z.boolean().default(true).optional(),
  hero: pageHeroSchema,
  stats: z.array(assetStatSchema),
  statsNote: z.string().max(500).optional(),
  blocks: z.array(assetBlockSchema),
  cta: z.object({
    title: z.string().max(300),
    description: z.string().max(1000),
    button: z.string().max(100),
    buttonLink: z.string().max(500).optional(),
  }),
});

const milestoneSchema = z.object({
  id: z.string(),
  slug: z.string().max(120).optional(),
  year: z.string().max(20),
  subtitle: z.string().max(200),
  title: z.string().max(200),
  description: z.string().max(1000),
  location: z.string().max(300).optional(),
  overview: z.string().max(5000).optional(),
  metrics: z.array(z.object({
    label: z.string().max(100),
    value: z.string().max(200),
  })).optional(),
  highlights: z.array(z.string().max(500)).optional(),
  phases: z.array(z.object({
    title: z.string().max(200),
    period: z.string().max(100),
    summary: z.string().max(500),
  })).optional(),
  link: z.string().max(500).optional(),
  linkLabel: z.string().max(100).optional(),
  heroImage: z.string().max(500).optional(),
  gallery: z.array(z.object({
    image: z.string().max(500),
    caption: z.string().max(200).optional(),
  })).optional(),
});

const strategySchema = z.object({
  visible: z.boolean().default(true).optional(),
  label: z.string().max(100).optional(),
  titlePrefix: z.string().max(200).optional(),
  title: z.string().max(200),
  description: z.string().max(2000),
  list: z.array(z.string().max(500)),
  button: z.string().max(100),
  buttonLink: z.string().max(500).optional(),
  exploreButton: z.string().max(100).optional(),
  exploreButtonLink: z.string().max(500).optional(),
  backdropImage: z.string().max(500).optional(),
  milestones: z.array(milestoneSchema),
});

const memberSchema = z.object({
  id: z.string(),
  name: z.string().max(200),
  title: z.string().max(200),
  description: z.string().max(5000),
  image: z.string().max(500).optional(),
});

const boardSchema = z.object({
  visible: z.boolean().default(true).optional(),
  title: z.string().max(500),
  description: z.string().max(2000),
  members: z.array(memberSchema),
});

// /board page
const boardPageSchema = z.object({
  visible: z.boolean().default(true).optional(),
  hero: pageHeroSchema,
  directorsSection: z.object({
    label: z.string().max(100),
    title: z.string().max(200),
  }),
  directors: z.array(memberSchema),
  commissionersSection: z.object({
    label: z.string().max(100),
    title: z.string().max(200),
  }),
  commissioners: z.array(memberSchema),
  cta: z.object({
    title: z.string().max(300),
    description: z.string().max(1000),
    button1: z.string().max(100).optional(),
    button1Link: z.string().max(500).optional(),
    button2: z.string().max(100).optional(),
    button2Link: z.string().max(500).optional(),
  }),
});

const forewordSchema = z.object({
  visible: z.boolean().default(true).optional(),
  text: z.string().max(5000),
  profileName: z.string().max(200),
  profileTitle: z.string().max(500),
  profileImage: z.string().max(500).optional(),
  button: z.string().max(100).optional(),
  buttonLink: z.string().max(500).optional(),
  footerTitle: z.string().max(200).optional(),
  footerSubtitle: z.string().max(500).optional(),
});

// /foreword page
const forewordPageSchema = z.object({
  visible: z.boolean().default(true).optional(),
  label: z.string().max(100),
  title1: z.string().max(300),
  title2: z.string().max(300),
  text: z.string().max(10000),
  profileName: z.string().max(200),
  profileTitle: z.string().max(500),
  profileImage: z.string().max(500).optional(),
  position: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  button1: z.string().max(100).optional(),
  button1Link: z.string().max(500).optional(),
  button2: z.string().max(100).optional(),
  button2Link: z.string().max(500).optional(),
});

// /investor page (RUPS & shareholder announcements)
const investorAnnouncementSchema = z.object({
  id: z.string(),
  type: z.string().max(100),
  title: z.string().max(300),
  date: z.string().max(100),
  time: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
  description: z.string().max(5000),
  documentUrl: z.string().max(500).optional(),
  documentLabel: z.string().max(100).optional(),
  meetingType: z.enum(['offline', 'online', 'hybrid']).optional(),
  zoomLink: z.string().max(500).optional(),
  mapsLink: z.string().max(500).optional(),
});

const investorPageSchema = z.object({
  visible: z.boolean().default(true).optional(),
  hero: pageHeroSchema,
  announcements: z.array(investorAnnouncementSchema),
  emptyText: z.string().max(500).optional(),
  cta: z.object({
    title: z.string().max(300),
    description: z.string().max(1000),
    button: z.string().max(100).optional(),
    buttonLink: z.string().max(500).optional(),
  }),
});

// #contact (footer)
const footerLinkSchema = z.object({
  id: z.string(),
  label: z.string().max(100),
  href: z.string().max(500),
});

const footerSchema = z.object({
  visible: z.boolean().default(true).optional(),
  companyName: z.string().max(200).optional(),
  ticker: z.string().max(200).optional(),
  description: z.string().max(1000),
  headOffice: z.string().max(500),
  contact: z.string().max(500),
  telephone: z.string().max(100).optional(),
  links: z.array(footerLinkSchema).optional(),
  legalLinks: z.array(footerLinkSchema).optional(),
  form: z.object({
    title: z.string().max(200),
    description: z.string().max(1000),
    namePlaceholder: z.string().max(200),
    emailPlaceholder: z.string().max(200),
    messagePlaceholder: z.string().max(500),
    button: z.string().max(100),
    recipientEmail: z.string().max(200).optional(),
  }).optional(),
  copyright: z.string().max(500),
});

// 🔒 SECURITY: Full payload schema for the CMS POST endpoint
const siteSchema = z.object({
  visible: z.boolean().default(true).optional(),
  logoText: z.string().max(100),
  logoImage: z.string().max(500).optional(),
  favicon: z.string().max(500).optional(),
  // When true, visitors see an under-construction page instead of the site
  maintenance: z.boolean().optional(),
  maintenanceMessage: z.string().max(500).optional(),
});

const navItemSchema = z.object({
  id: z.string(),
  label: z.string().max(100),
  href: z.string().max(500),
  enabled: z.boolean().optional(),
  cta: z.boolean().optional(),
});

const navSchema = z.object({
  items: z.array(navItemSchema),
});

export const cmsPayloadSchema = z.object({
  site: siteSchema.optional(),
  nav: navSchema.optional(),
  hero: heroSchema.optional(),
  mission: missionSchema.optional(),
  about: aboutSchema.optional(),
  aboutPage: aboutPageSchema.optional(),
  exploration: explorationSchema.optional(),
  assetsPage: assetsPageSchema.optional(),
  strategy: strategySchema.optional(),
  board: boardSchema.optional(),
  boardPage: boardPageSchema.optional(),
  foreword: forewordSchema.optional(),
  forewordPage: forewordPageSchema.optional(),
  investorPage: investorPageSchema.optional(),
  footer: footerSchema.optional(),
});

// ─── Upload Schema ────────────────────────────────────────────────────────────

// 🔒 SECURITY: Strict file upload validation
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
export const ALLOWED_DOCUMENT_TYPES = ['application/pdf'];
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

// ─── Login Schema ─────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export type CmsPayload = z.infer<typeof cmsPayloadSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

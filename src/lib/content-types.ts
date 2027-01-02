import { DEFAULT_ACADEMIC_YEAR, normalizeAcademicYear } from "./utils";

export type AcademicYear = string;

export interface EventItem {
  id: string;
  title: string;
  description: string;
  long_description?: string;
  date: string;
  end_date?: string;
  time?: string;
  location: string;
  image_url?: string;
  type?: string;
  category?: string;
  organizer?: string;
  brochure_url?: string;
  registration_url?: string;
  has_registration: boolean;
  is_past: boolean;
  academicYear?: AcademicYear;
  gallery_images?: string[];
  created_at?: string;
  updated_by_name?: string;
}

export function isEventCompleted(event: EventItem): boolean {
  if (event.is_past) return true;
  if (!event.date) return false;

  try {
    const dateToCheck = (event.end_date || event.date).trim();
    if (!dateToCheck) return false;

    const isIsoDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateToCheck);
    const parsed = isIsoDateOnly
      ? new Date(`${dateToCheck}T23:59:59`)
      : new Date(dateToCheck);

    if (Number.isNaN(parsed.getTime())) return false;

    if (!isIsoDateOnly) {
      parsed.setHours(23, 59, 59, 999);
    }
    return Date.now() > parsed.getTime();
  } catch {
    return false;
  }
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  category?: string;
  image_url?: string;
  github?: string;
  linkedin?: string;
  instagram?: string;
  email?: string;
  bio?: string;
  graduation_year?: string;
  academicYear?: AcademicYear;
  skills?: string[];
  achievements?: string[];
  display_order?: number;
  created_at?: string;
  updated_by_name?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  designation: string;
  department?: string;
  qualification?: string;
  expertise?: string[];
  email?: string;
  image_url?: string;
  bio?: string;
  display_order?: number;
  created_at?: string;
  updated_by_name?: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  category: string;
  link: string;
  tags?: string[];
  author?: string;
  created_at?: string;
  updated_by_name?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  abstract: string;
  team: string[];
  advisor: string;
  techStack: string[];
  image: string;
  gallery: string[];
  academicYear?: AcademicYear;
  github?: string;
  demo?: string;
  created_at?: string;
  updated_by_name?: string;
}

export interface NptelItem {
  id: string;
  name: string;
  course: string;
  cert: string;
  score: string;
  year: string;
  academicYear?: AcademicYear;
  isFaculty?: boolean;
  created_at?: string;
  updated_by_name?: string;
}

export interface HighlightItem {
  id: string;
  title: string;
  category: string;
  team: string;
  location: string;
  date: string;
  description: string;
  achievement?: string;
  image: string;
  gallery: string[];
  academicYear?: AcademicYear;
  created_at?: string;
  updated_by_name?: string;
}

export interface FestSubEvent {
  id: string;
  festId: "vectors" | "kurukshetra" | "rhythms";
  title: string;
  organizer: string;
  winner: string;
  runnerUp: string;
  desc: string;
  detailedInfo: string;
  image: string;
  academicYear?: AcademicYear;
  eventGallery: string[];
  created_at?: string;
  updated_by_name?: string;
}

export interface TopperItem {
  id: string;
  semType: "Odd" | "Even";
  yearBatch: "SE" | "TE" | "BE";
  rank: string;
  name: string;
  sgpa: string;
  display_order?: number;
  created_at?: string;
  updated_by_name?: string;
}

export interface DomainAwardItem {
  id: string;
  title: string;
  recipient: string;
  domain: string;
  display_order?: number;
  created_at?: string;
  updated_by_name?: string;
}

export interface HeroNewsItem {
  id: string;
  eyebrow: string;
  date: string;
  title: string;
  link: string;
  active?: boolean;
}

export const DEFAULT_HERO_NEWS: HeroNewsItem[] = [
  {
    id: "vectors-2026",
    eyebrow: "ANNUAL TECH FEST",
    date: "AUG 10, 2026",
    title: "VECTORS 2026: National AI Hackathon & Tech Fest Announced",
    link: "/events/fests/vectors",
    active: true,
  },
  {
    id: "department-updates",
    eyebrow: "DEPARTMENT UPDATES",
    date: "LIVE NOW",
    title: "Explore Upcoming Workshops, Seminars & Coding Battles at SHAIDS",
    link: "/events",
    active: true,
  },
];

const LEGACY_DEFAULT_ANNOUNCEMENT = "VECTORS 2026 National AI Hackathon Announced!";

export function serializeHeroNews(items: HeroNewsItem[]): string {
  return JSON.stringify(items);
}

/**
 * Parses `home_config.announcement_text` into structured hero news items.
 * Supports JSON arrays (`HeroNewsItem[]`) and gracefully falls back for legacy plain strings.
 */
export function parseHeroNews(raw?: string | null): HeroNewsItem[] {
  const trimmed = (raw || "").trim();
  if (!trimmed) return DEFAULT_HERO_NEWS;

  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) return DEFAULT_HERO_NEWS;

      const items: HeroNewsItem[] = [];
      for (let i = 0; i < parsed.length; i++) {
        const entry = parsed[i];
        if (!entry || typeof entry !== "object") continue;
        const rec = entry as Record<string, unknown>;
        const title = asString(rec.title).trim();
        if (!title) continue;
        items.push({
          id: asString(rec.id).trim() || `news-${i}`,
          eyebrow: asString(rec.eyebrow).trim() || "UPDATE",
          date: asString(rec.date).trim(),
          title,
          link: asString(rec.link).trim() || "/events",
          active: rec.active !== false,
        });
      }
      return items;
    } catch {
      return DEFAULT_HERO_NEWS;
    }
  }

  if (trimmed === LEGACY_DEFAULT_ANNOUNCEMENT) {
    return DEFAULT_HERO_NEWS;
  }

  return [
    {
      id: "legacy-announcement",
      eyebrow: "ANNOUNCEMENT",
      date: "LATEST",
      title: trimmed,
      link: "/events",
      active: true,
    },
  ];
}

export interface HeroCarouselSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image_url?: string;
  gradient: string;
  accentColor: string;
  active?: boolean;
}

export const DEFAULT_HERO_CAROUSEL: HeroCarouselSlide[] = [
  {
    id: "hero-slide-1",
    tag: "01 // COMMITTEE MOMENTS",
    title: "Core Committee Hackathon Night ⚡",
    subtitle: "High energy, caffeine & late-night code deployment",
    gradient: "from-[#051c3d] via-[#09356d] to-[#0b4b9b]",
    accentColor: "#0e76ff",
    active: true,
  },
  {
    id: "hero-slide-2",
    tag: "02 // TEAM SHAIDS 2026",
    title: "Vectors Tech Fest Crew 🎉",
    subtitle: "The visionaries & organizers behind Vectors 2026",
    gradient: "from-[#082247] via-[#0c4080] to-[#125ebf]",
    accentColor: "#00f0ff",
    active: true,
  },
  {
    id: "hero-slide-3",
    tag: "03 // BEYOND THE LAB",
    title: "AI Dept Outings & Celebrations 🍕",
    subtitle: "Work hard, party harder — the SHAIDS student family",
    gradient: "from-[#041630] via-[#072d5c] to-[#0a468c]",
    accentColor: "#3b82f6",
    active: true,
  },
  {
    id: "hero-slide-4",
    tag: "04 // BEHIND THE CODE",
    title: "Interactive Workshops & Mentorship 🚀",
    subtitle: "Connecting peers, alumni & industry leaders",
    gradient: "from-[#061e42] via-[#0b3c78] to-[#1055ab]",
    accentColor: "#60a5fa",
    active: true,
  },
];

export function serializeHeroCarousel(items: HeroCarouselSlide[]): string {
  return JSON.stringify(items);
}

/**
 * Parses `home_config.about_text` as a JSON array of hero carousel slides so no
 * SQL migration is required. Falls back to `DEFAULT_HERO_CAROUSEL` for empty or
 * legacy plain-text values.
 */
export function parseHeroCarousel(raw: string | null | undefined): HeroCarouselSlide[] {
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed || !trimmed.startsWith("[")) {
    return DEFAULT_HERO_CAROUSEL;
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) return DEFAULT_HERO_CAROUSEL;
    const items: HeroCarouselSlide[] = [];
    for (let i = 0; i < parsed.length; i++) {
      const entry = parsed[i];
      if (!entry || typeof entry !== "object") continue;
      const rec = entry as Record<string, unknown>;
      const title = asString(rec.title).trim();
      const imageUrl = asOptionalString(rec.image_url);
      if (!title && !imageUrl) continue;
      const fallback = DEFAULT_HERO_CAROUSEL[i % DEFAULT_HERO_CAROUSEL.length];
      items.push({
        id: asString(rec.id).trim() || `hero-slide-${i + 1}`,
        tag: asString(rec.tag).trim() || `0${i + 1} // SHAIDS`,
        title,
        subtitle: asString(rec.subtitle).trim(),
        image_url: imageUrl,
        gradient: asString(rec.gradient).trim() || fallback.gradient,
        accentColor: asString(rec.accentColor).trim() || fallback.accentColor,
        active: rec.active !== false,
      });
    }
    return items.length > 0 ? items : DEFAULT_HERO_CAROUSEL;
  } catch {
    return DEFAULT_HERO_CAROUSEL;
  }
}

export interface HomeConfig {
  hero_headline: string;
  hero_subtitle: string;
  announcement_text: string;
  about_text: string;
  stat_members: string;
  stat_events: string;
  stat_workshops: string;
  image_events?: string;
  image_team?: string;
  image_resources?: string;
  image_staff?: string;
  updated_by_name?: string;
}

export interface FestGalleries {
  vectors: string[];
  kurukshetra: string[];
  rhythms: string[];
}

export const DEFAULT_FEST_GALLERIES: FestGalleries = {
  vectors: [],
  kurukshetra: [],
  rhythms: [],
};

export const DEFAULT_HOME_CONFIG: HomeConfig = {
  hero_headline: "Innovating Intelligence",
  hero_subtitle:
    "The official student community of Department of Artificial Intelligence & Data Science at ACPCE. We are the bridge between academic theory and the cutting-edge reality of AI & Data Science.",
  announcement_text: serializeHeroNews(DEFAULT_HERO_NEWS),
  about_text: serializeHeroCarousel(DEFAULT_HERO_CAROUSEL),
  stat_members: "480+",
  stat_events: "24+",
  stat_workshops: "16+",
  image_events: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
  image_team: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80",
  image_resources: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&q=80",
  image_staff: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80",
};

export interface ContentSnapshot {
  events: EventItem[];
  team: TeamMember[];
  staff: StaffMember[];
  resources: ResourceItem[];
  projects: ProjectItem[];
  nptel: NptelItem[];
  highlights: HighlightItem[];
  festSubEvents: FestSubEvent[];
  festGalleries: FestGalleries;
  toppers: TopperItem[];
  domainAwards: DomainAwardItem[];
  homeConfig: HomeConfig;
}

export const EMPTY_SNAPSHOT: ContentSnapshot = {
  events: [],
  team: [],
  staff: [],
  resources: [],
  projects: [],
  nptel: [],
  highlights: [],
  festSubEvents: [],
  festGalleries: DEFAULT_FEST_GALLERIES,
  toppers: [],
  domainAwards: [],
  homeConfig: DEFAULT_HOME_CONFIG,
};

export type DbRow = Record<string, unknown>;

export function asString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

export function asOptionalString(val: unknown): string | undefined {
  return typeof val === "string" && val.length > 0 ? val : undefined;
}

export function asStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === "string") : [];
}

export function asAcademicYear(val: unknown): AcademicYear {
  return typeof val === "string" ? normalizeAcademicYear(val, DEFAULT_ACADEMIC_YEAR) : DEFAULT_ACADEMIC_YEAR;
}

export function asDisplayOrder(val: unknown): number | undefined {
  return typeof val === "number" && Number.isFinite(val) ? val : undefined;
}

export function mapEventRow(r: DbRow): EventItem {
  return {
    id: asString(r.id),
    title: asString(r.title),
    description: asString(r.description),
    long_description: asOptionalString(r.long_description),
    date: asString(r.date),
    end_date: asOptionalString(r.end_date),
    time: asOptionalString(r.time),
    location: asString(r.location),
    image_url: asOptionalString(r.image_url),
    type: asOptionalString(r.type),
    category: asOptionalString(r.category),
    organizer: asOptionalString(r.organizer),
    brochure_url: asOptionalString(r.brochure_url),
    registration_url: asOptionalString(r.registration_url),
    has_registration: Boolean(r.has_registration),
    is_past: Boolean(r.is_past),
    academicYear: asAcademicYear(r.academic_year),
    gallery_images: asStringArray(r.gallery_images),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapTeamRow(r: DbRow): TeamMember {
  return {
    id: asString(r.id),
    name: asString(r.name),
    role: asString(r.role),
    category: asOptionalString(r.category),
    image_url: asOptionalString(r.image_url),
    github: asOptionalString(r.github),
    linkedin: asOptionalString(r.linkedin),
    instagram: asOptionalString(r.instagram),
    email: asOptionalString(r.email),
    bio: asOptionalString(r.bio),
    graduation_year: asOptionalString(r.graduation_year),
    academicYear: asAcademicYear(r.academic_year),
    skills: asStringArray(r.skills),
    achievements: asStringArray(r.achievements),
    display_order: asDisplayOrder(r.display_order),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapStaffRow(r: DbRow): StaffMember {
  return {
    id: asString(r.id),
    name: asString(r.name),
    designation: asString(r.designation),
    department: asOptionalString(r.department),
    qualification: asOptionalString(r.qualification),
    expertise: asStringArray(r.expertise),
    email: asOptionalString(r.email),
    image_url: asOptionalString(r.image_url),
    bio: asOptionalString(r.bio),
    display_order: asDisplayOrder(r.display_order),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapResourceRow(r: DbRow): ResourceItem {
  return {
    id: asString(r.id),
    title: asString(r.title),
    description: asString(r.description),
    category: asString(r.category),
    link: asString(r.link),
    tags: asStringArray(r.tags),
    author: asOptionalString(r.author),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapProjectRow(r: DbRow): ProjectItem {
  return {
    id: asString(r.id),
    title: asString(r.title),
    category: asString(r.category),
    abstract: asString(r.abstract),
    team: asStringArray(r.team),
    advisor: asString(r.advisor),
    techStack: asStringArray(r.tech_stack),
    image: asString(r.image),
    gallery: asStringArray(r.gallery),
    academicYear: asAcademicYear(r.academic_year),
    github: asOptionalString(r.github),
    demo: asOptionalString(r.demo),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapNptelRow(r: DbRow): NptelItem {
  return {
    id: asString(r.id),
    name: asString(r.name),
    course: asString(r.course),
    cert: asString(r.cert),
    score: asString(r.score),
    year: asString(r.year),
    academicYear: asAcademicYear(r.academic_year),
    isFaculty: Boolean(r.is_faculty),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapHighlightRow(r: DbRow): HighlightItem {
  return {
    id: asString(r.id),
    title: asString(r.title),
    category: asString(r.category),
    team: asString(r.team),
    location: asString(r.location),
    date: asString(r.date),
    description: asString(r.description),
    achievement: asOptionalString(r.achievement),
    image: asString(r.image),
    gallery: asStringArray(r.gallery),
    academicYear: asAcademicYear(r.academic_year),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapFestSubEventRow(r: DbRow): FestSubEvent {
  const rawFest = asString(r.fest_id, "vectors");
  const festId: FestSubEvent["festId"] =
    rawFest === "kurukshetra" || rawFest === "rhythms" ? rawFest : "vectors";
  return {
    id: asString(r.id),
    festId,
    title: asString(r.title),
    organizer: asString(r.organizer),
    winner: asString(r.winner),
    runnerUp: asString(r.runner_up),
    desc: asString(r.desc_text ?? r.desc),
    detailedInfo: asString(r.detailed_info),
    image: asString(r.image),
    academicYear: asAcademicYear(r.academic_year),
    eventGallery: asStringArray(r.event_gallery),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapTopperRow(r: DbRow): TopperItem {
  const semType: TopperItem["semType"] = r.sem_type === "Odd" ? "Odd" : "Even";
  const yearBatch: TopperItem["yearBatch"] =
    r.year_batch === "TE" || r.year_batch === "BE" ? r.year_batch : "SE";
  return {
    id: asString(r.id),
    semType,
    yearBatch,
    rank: asString(r.rank),
    name: asString(r.name),
    sgpa: asString(r.sgpa),
    display_order: asDisplayOrder(r.display_order),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapDomainAwardRow(r: DbRow): DomainAwardItem {
  return {
    id: asString(r.id),
    title: asString(r.title),
    recipient: asString(r.recipient),
    domain: asString(r.domain),
    display_order: asDisplayOrder(r.display_order),
    created_at: asOptionalString(r.created_at),
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function mapHomeConfigRow(r: DbRow): HomeConfig {
  return {
    hero_headline: asString(r.hero_headline, DEFAULT_HOME_CONFIG.hero_headline),
    hero_subtitle: asString(r.hero_subtitle, DEFAULT_HOME_CONFIG.hero_subtitle),
    announcement_text: asString(r.announcement_text, DEFAULT_HOME_CONFIG.announcement_text),
    about_text: asString(r.about_text, DEFAULT_HOME_CONFIG.about_text),
    stat_members: asString(r.stat_members, DEFAULT_HOME_CONFIG.stat_members),
    stat_events: asString(r.stat_events, DEFAULT_HOME_CONFIG.stat_events),
    stat_workshops: asString(r.stat_workshops, DEFAULT_HOME_CONFIG.stat_workshops),
    image_events: asOptionalString(r.image_events) ?? DEFAULT_HOME_CONFIG.image_events,
    image_team: asOptionalString(r.image_team) ?? DEFAULT_HOME_CONFIG.image_team,
    image_resources: asOptionalString(r.image_resources) ?? DEFAULT_HOME_CONFIG.image_resources,
    image_staff: asOptionalString(r.image_staff) ?? DEFAULT_HOME_CONFIG.image_staff,
    updated_by_name: asOptionalString(r.updated_by_name),
  };
}

export function sortAscendingByOrder<T extends { display_order?: number; created_at?: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const ordA = a.display_order ?? 0;
    const ordB = b.display_order ?? 0;
    if (ordA > 0 && ordB > 0 && ordA !== ordB) return ordA - ordB;
    if (ordA > 0 && ordB <= 0) return -1;
    if (ordB > 0 && ordA <= 0) return 1;
    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return timeA - timeB;
  });
}

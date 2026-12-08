'use client';

import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useMemo,
    useRef,
} from 'react';
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import {
    supabase,
    isSupabaseConfigured,
    isValidUUID,
    generateUUID,
    cleanupRemovedMedia,
} from '@/lib/supabase';
import { getErrorMessage } from '@/lib/utils';
import { toast } from 'sonner';

export type AcademicYear = '2026-27' | '2025-26';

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
}

export function isEventCompleted(event: EventItem): boolean {
    if (event.is_past) return true;
    if (!event.date) return false;

    try {
        const dateToCheck = event.end_date || event.date;
        const targetDate = new Date(`${dateToCheck}T23:59:59`).getTime();
        if (Number.isNaN(targetDate)) return false;
        return Date.now() > targetDate;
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
}

export interface FestSubEvent {
    id: string;
    festId: 'vectors' | 'kurukshetra' | 'rhythms';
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
}

export interface TopperItem {
    id: string;
    semType: 'Odd' | 'Even';
    yearBatch: 'SE' | 'TE' | 'BE';
    rank: string;
    name: string;
    sgpa: string;
    display_order?: number;
    created_at?: string;
}

export interface DomainAwardItem {
    id: string;
    title: string;
    recipient: string;
    domain: string;
    display_order?: number;
    created_at?: string;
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
    hero_headline: 'Innovating Intelligence',
    hero_subtitle:
        'The official student community of Department of Artificial Intelligence & Data Science at ACPCE. We are the bridge between academic theory and the cutting-edge reality of AI & Data Science.',
    announcement_text: 'VECTORS 2026 National AI Hackathon Announced!',
    about_text:
        'SHAIDS (Student Hub for Artificial Intelligence & Data Science) is dedicated to fostering innovation, technical growth, and collaborative learning across all batches.',
    stat_members: '480+',
    stat_events: '24+',
    stat_workshops: '16+',
    image_events: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
    image_team: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80',
    image_resources: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&q=80',
    image_staff: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80',
};

interface ContentSnapshot {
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

const EMPTY_SNAPSHOT: ContentSnapshot = {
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

const CONTENT_CACHE_KEY = 'shaids_content_cache_v2';
const LIVE_SIGNAL_KEY = 'shaids_live_signal';
const LIVE_CHANNEL_NAME = 'shaids-live-sync';
const FOCUS_THROTTLE_MS = 15_000;
const HEARTBEAT_INTERVAL_MS = 30_000;
const REALTIME_DEBOUNCE_MS = 150;

type SyncTableName =
    | 'events'
    | 'team'
    | 'staff'
    | 'resources'
    | 'projects'
    | 'nptel'
    | 'highlights'
    | 'fest_sub_events'
    | 'fest_galleries'
    | 'toppers'
    | 'domain_awards'
    | 'home_config';

type BroadcastSyncMessage =
    | { type: 'SYNC_REFRESH'; ts?: number }
    | {
          type: 'PATCH';
          table: SyncTableName;
          eventType: 'INSERT' | 'UPDATE' | 'DELETE';
          item?: Record<string, unknown>;
          id?: string;
          ts?: number;
      }
    | { type: 'SET_STATE'; table: 'team' | 'staff'; data: TeamMember[] | StaffMember[]; ts?: number };

type DbRow = Record<string, unknown>;

function asString(val: unknown, fallback = ''): string {
    return typeof val === 'string' ? val : fallback;
}

function asOptionalString(val: unknown): string | undefined {
    return typeof val === 'string' && val.length > 0 ? val : undefined;
}

function asStringArray(val: unknown): string[] {
    return Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
}

function asAcademicYear(val: unknown): AcademicYear {
    return val === '2025-26' ? '2025-26' : '2026-27';
}

function asDisplayOrder(val: unknown): number | undefined {
    return typeof val === 'number' && Number.isFinite(val) ? val : undefined;
}

function mapEventRow(r: DbRow): EventItem {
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
    };
}

function mapTeamRow(r: DbRow): TeamMember {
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
    };
}

function mapStaffRow(r: DbRow): StaffMember {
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
    };
}

function mapResourceRow(r: DbRow): ResourceItem {
    return {
        id: asString(r.id),
        title: asString(r.title),
        description: asString(r.description),
        category: asString(r.category),
        link: asString(r.link),
        tags: asStringArray(r.tags),
        author: asOptionalString(r.author),
        created_at: asOptionalString(r.created_at),
    };
}

function mapProjectRow(r: DbRow): ProjectItem {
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
    };
}

function mapNptelRow(r: DbRow): NptelItem {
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
    };
}

function mapHighlightRow(r: DbRow): HighlightItem {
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
    };
}

function mapFestSubEventRow(r: DbRow): FestSubEvent {
    const rawFest = asString(r.fest_id, 'vectors');
    const festId: FestSubEvent['festId'] =
        rawFest === 'kurukshetra' || rawFest === 'rhythms' ? rawFest : 'vectors';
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
    };
}

function mapTopperRow(r: DbRow): TopperItem {
    const semType: TopperItem['semType'] = r.sem_type === 'Odd' ? 'Odd' : 'Even';
    const yearBatch: TopperItem['yearBatch'] =
        r.year_batch === 'TE' || r.year_batch === 'BE' ? r.year_batch : 'SE';
    return {
        id: asString(r.id),
        semType,
        yearBatch,
        rank: asString(r.rank),
        name: asString(r.name),
        sgpa: asString(r.sgpa),
        display_order: asDisplayOrder(r.display_order),
        created_at: asOptionalString(r.created_at),
    };
}

function mapDomainAwardRow(r: DbRow): DomainAwardItem {
    return {
        id: asString(r.id),
        title: asString(r.title),
        recipient: asString(r.recipient),
        domain: asString(r.domain),
        display_order: asDisplayOrder(r.display_order),
        created_at: asOptionalString(r.created_at),
    };
}

function mapHomeConfigRow(r: DbRow): HomeConfig {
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
    };
}

function sortAscendingByOrder<T extends { display_order?: number; created_at?: string }>(items: T[]): T[] {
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

function readContentCache(): ContentSnapshot | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.localStorage.getItem(CONTENT_CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<ContentSnapshot>;
        return {
            events: Array.isArray(parsed.events) ? parsed.events : [],
            team: Array.isArray(parsed.team) ? parsed.team : [],
            staff: Array.isArray(parsed.staff) ? parsed.staff : [],
            resources: Array.isArray(parsed.resources) ? parsed.resources : [],
            projects: Array.isArray(parsed.projects) ? parsed.projects : [],
            nptel: Array.isArray(parsed.nptel) ? parsed.nptel : [],
            highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
            festSubEvents: Array.isArray(parsed.festSubEvents) ? parsed.festSubEvents : [],
            festGalleries: parsed.festGalleries
                ? { ...DEFAULT_FEST_GALLERIES, ...parsed.festGalleries }
                : DEFAULT_FEST_GALLERIES,
            toppers: Array.isArray(parsed.toppers) ? parsed.toppers : [],
            domainAwards: Array.isArray(parsed.domainAwards) ? parsed.domainAwards : [],
            homeConfig: parsed.homeConfig
                ? { ...DEFAULT_HOME_CONFIG, ...parsed.homeConfig }
                : DEFAULT_HOME_CONFIG,
        };
    } catch {
        return null;
    }
}

function writeContentCache(snapshot: ContentSnapshot): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(snapshot));
    } catch {
        // Ignore quota / private-mode storage errors
    }
}

function upsertById<T extends { id: string }>(
    list: T[],
    item: T,
    prepend = true
): T[] {
    const idx = list.findIndex((existing) => existing.id === item.id);
    if (idx === -1) {
        return prepend ? [item, ...list] : [...list, item];
    }
    const next = [...list];
    next[idx] = item;
    return next;
}

interface ContentContextType {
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
    loading: boolean;
    synced: boolean;
    academicYear: AcademicYear;
    setAcademicYear: (ay: AcademicYear) => void;
    refreshContent: () => Promise<void>;
    saveEvent: (event: EventItem) => Promise<void>;
    deleteEvent: (id: string) => Promise<void>;
    saveTeamMember: (member: TeamMember) => Promise<void>;
    deleteTeamMember: (id: string) => Promise<void>;
    reorderTeamMembers: (members: TeamMember[]) => Promise<void>;
    saveStaffMember: (member: StaffMember) => Promise<void>;
    deleteStaffMember: (id: string) => Promise<void>;
    reorderStaffMembers: (members: StaffMember[]) => Promise<void>;
    saveResource: (resource: ResourceItem) => Promise<void>;
    deleteResource: (id: string) => Promise<void>;
    saveProject: (project: ProjectItem) => Promise<void>;
    deleteProject: (id: string) => Promise<void>;
    saveNptel: (nptel: NptelItem) => Promise<void>;
    deleteNptel: (id: string) => Promise<void>;
    saveHighlight: (highlight: HighlightItem) => Promise<void>;
    deleteHighlight: (id: string) => Promise<void>;
    saveFestSubEvent: (subEvent: FestSubEvent) => Promise<void>;
    deleteFestSubEvent: (id: string) => Promise<void>;
    saveFestGallery: (festId: 'vectors' | 'kurukshetra' | 'rhythms', gallery: string[]) => Promise<void>;
    saveTopper: (topper: TopperItem) => Promise<void>;
    deleteTopper: (id: string) => Promise<void>;
    saveDomainAward: (award: DomainAwardItem) => Promise<void>;
    deleteDomainAward: (id: string) => Promise<void>;
    updateHomeConfig: (config: HomeConfig) => Promise<void>;
}

const ContentContext = createContext<ContentContextType | null>(null);

export function ContentProvider({ children }: { children: React.ReactNode }) {
    const [academicYear, setAcademicYear] = useState<AcademicYear>('2026-27');
    const [events, setEvents] = useState<EventItem[]>([]);
    const [team, setTeam] = useState<TeamMember[]>([]);
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [resources, setResources] = useState<ResourceItem[]>([]);
    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [nptel, setNptel] = useState<NptelItem[]>([]);
    const [highlights, setHighlights] = useState<HighlightItem[]>([]);
    const [festSubEvents, setFestSubEvents] = useState<FestSubEvent[]>([]);
    const [festGalleries, setFestGalleries] = useState<FestGalleries>(DEFAULT_FEST_GALLERIES);
    const [toppers, setToppers] = useState<TopperItem[]>([]);
    const [domainAwards, setDomainAwards] = useState<DomainAwardItem[]>([]);
    const [homeConfig, setHomeConfig] = useState<HomeConfig>(DEFAULT_HOME_CONFIG);
    const [loading, setLoading] = useState(true);
    const [synced, setSynced] = useState(false);

    const snapshotRef = useRef<ContentSnapshot>(EMPTY_SNAPSHOT);
    const inFlightRefreshRef = useRef<Promise<void> | null>(null);
    const lastCheckTimeRef = useRef<number>(0);

    const applySnapshotToState = useCallback((next: ContentSnapshot) => {
        snapshotRef.current = next;
        setEvents(next.events);
        setTeam(next.team);
        setStaff(next.staff);
        setResources(next.resources);
        setProjects(next.projects);
        setNptel(next.nptel);
        setHighlights(next.highlights);
        setFestSubEvents(next.festSubEvents);
        setFestGalleries(next.festGalleries);
        setToppers(next.toppers);
        setDomainAwards(next.domainAwards);
        setHomeConfig(next.homeConfig);
    }, []);

    const patchCacheSnapshot = useCallback((partial: Partial<ContentSnapshot>) => {
        const next: ContentSnapshot = {
            ...snapshotRef.current,
            ...partial,
        };
        snapshotRef.current = next;
        writeContentCache(next);
    }, []);

    const broadcastMessage = useCallback((message: BroadcastSyncMessage) => {
        if (typeof window === 'undefined') return;
        const payload = { ...message, ts: Date.now() };
        if ('BroadcastChannel' in window) {
            try {
                const bc = new BroadcastChannel(LIVE_CHANNEL_NAME);
                bc.postMessage(payload);
                bc.close();
            } catch {
                // Ignore BroadcastChannel errors
            }
        }
        try {
            window.localStorage.setItem(LIVE_SIGNAL_KEY, JSON.stringify(payload));
        } catch {
            // Ignore localStorage signal errors
        }
    }, []);

    const applyRealtimePatch = useCallback(
        (
            table: SyncTableName,
            eventType: 'INSERT' | 'UPDATE' | 'DELETE',
            row?: DbRow,
            oldId?: string
        ) => {
            const targetId = asString(row?.id) || oldId || '';
            switch (table) {
                case 'events':
                    setEvents((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((e) => e.id !== targetId)
                                : row
                                  ? upsertById(prev, mapEventRow(row), true)
                                  : prev;
                        patchCacheSnapshot({ events: next });
                        return next;
                    });
                    break;
                case 'team':
                    setTeam((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((m) => m.id !== targetId)
                                : row
                                  ? sortAscendingByOrder(upsertById(prev, mapTeamRow(row), false))
                                  : prev;
                        patchCacheSnapshot({ team: next });
                        return next;
                    });
                    break;
                case 'staff':
                    setStaff((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((m) => m.id !== targetId)
                                : row
                                  ? sortAscendingByOrder(upsertById(prev, mapStaffRow(row), false))
                                  : prev;
                        patchCacheSnapshot({ staff: next });
                        return next;
                    });
                    break;
                case 'resources':
                    setResources((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((r) => r.id !== targetId)
                                : row
                                  ? upsertById(prev, mapResourceRow(row), true)
                                  : prev;
                        patchCacheSnapshot({ resources: next });
                        return next;
                    });
                    break;
                case 'projects':
                    setProjects((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((p) => p.id !== targetId)
                                : row
                                  ? upsertById(prev, mapProjectRow(row), true)
                                  : prev;
                        patchCacheSnapshot({ projects: next });
                        return next;
                    });
                    break;
                case 'nptel':
                    setNptel((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((n) => n.id !== targetId)
                                : row
                                  ? upsertById(prev, mapNptelRow(row), true)
                                  : prev;
                        patchCacheSnapshot({ nptel: next });
                        return next;
                    });
                    break;
                case 'highlights':
                    setHighlights((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((h) => h.id !== targetId)
                                : row
                                  ? upsertById(prev, mapHighlightRow(row), true)
                                  : prev;
                        patchCacheSnapshot({ highlights: next });
                        return next;
                    });
                    break;
                case 'fest_sub_events':
                    setFestSubEvents((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((s) => s.id !== targetId)
                                : row
                                  ? upsertById(prev, mapFestSubEventRow(row), true)
                                  : prev;
                        patchCacheSnapshot({ festSubEvents: next });
                        return next;
                    });
                    break;
                case 'fest_galleries':
                    if (row && (targetId === 'vectors' || targetId === 'kurukshetra' || targetId === 'rhythms')) {
                        setFestGalleries((prev) => {
                            const next: FestGalleries = {
                                ...prev,
                                [targetId]: eventType === 'DELETE' ? [] : asStringArray(row.gallery),
                            };
                            patchCacheSnapshot({ festGalleries: next });
                            return next;
                        });
                    }
                    break;
                case 'toppers':
                    setToppers((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((t) => t.id !== targetId)
                                : row
                                  ? sortAscendingByOrder(upsertById(prev, mapTopperRow(row), false))
                                  : prev;
                        patchCacheSnapshot({ toppers: next });
                        return next;
                    });
                    break;
                case 'domain_awards':
                    setDomainAwards((prev) => {
                        const next =
                            eventType === 'DELETE'
                                ? prev.filter((d) => d.id !== targetId)
                                : row
                                  ? sortAscendingByOrder(upsertById(prev, mapDomainAwardRow(row), false))
                                  : prev;
                        patchCacheSnapshot({ domainAwards: next });
                        return next;
                    });
                    break;
                case 'home_config':
                    if (row && eventType !== 'DELETE') {
                        const mapped = mapHomeConfigRow(row);
                        setHomeConfig(mapped);
                        patchCacheSnapshot({ homeConfig: mapped });
                    }
                    break;
            }
        },
        [patchCacheSnapshot]
    );

    const refreshSingleTable = useCallback(
        async (table: SyncTableName) => {
            if (!isSupabaseConfigured || !supabase) return;
            try {
                switch (table) {
                    case 'events': {
                        const { data } = await supabase
                            .from('events')
                            .select('*')
                            .order('created_at', { ascending: false });
                        if (data) {
                            const mapped = (data as DbRow[]).map(mapEventRow);
                            setEvents(mapped);
                            patchCacheSnapshot({ events: mapped });
                        }
                        break;
                    }
                    case 'team': {
                        const { data } = await supabase
                            .from('team')
                            .select('*')
                            .order('created_at', { ascending: true });
                        if (data) {
                            const mapped = sortAscendingByOrder((data as DbRow[]).map(mapTeamRow));
                            setTeam(mapped);
                            patchCacheSnapshot({ team: mapped });
                        }
                        break;
                    }
                    case 'staff': {
                        const { data } = await supabase
                            .from('staff')
                            .select('*')
                            .order('created_at', { ascending: true });
                        if (data) {
                            const mapped = sortAscendingByOrder((data as DbRow[]).map(mapStaffRow));
                            setStaff(mapped);
                            patchCacheSnapshot({ staff: mapped });
                        }
                        break;
                    }
                    case 'resources': {
                        const { data } = await supabase
                            .from('resources')
                            .select('*')
                            .order('created_at', { ascending: false });
                        if (data) {
                            const mapped = (data as DbRow[]).map(mapResourceRow);
                            setResources(mapped);
                            patchCacheSnapshot({ resources: mapped });
                        }
                        break;
                    }
                    case 'projects': {
                        const { data } = await supabase
                            .from('projects')
                            .select('*')
                            .order('created_at', { ascending: false });
                        if (data) {
                            const mapped = (data as DbRow[]).map(mapProjectRow);
                            setProjects(mapped);
                            patchCacheSnapshot({ projects: mapped });
                        }
                        break;
                    }
                    case 'nptel': {
                        const { data } = await supabase
                            .from('nptel')
                            .select('*')
                            .order('created_at', { ascending: false });
                        if (data) {
                            const mapped = (data as DbRow[]).map(mapNptelRow);
                            setNptel(mapped);
                            patchCacheSnapshot({ nptel: mapped });
                        }
                        break;
                    }
                    case 'highlights': {
                        const { data } = await supabase
                            .from('highlights')
                            .select('*')
                            .order('created_at', { ascending: false });
                        if (data) {
                            const mapped = (data as DbRow[]).map(mapHighlightRow);
                            setHighlights(mapped);
                            patchCacheSnapshot({ highlights: mapped });
                        }
                        break;
                    }
                    case 'fest_sub_events': {
                        const { data } = await supabase
                            .from('fest_sub_events')
                            .select('*')
                            .order('created_at', { ascending: false });
                        if (data) {
                            const mapped = (data as DbRow[]).map(mapFestSubEventRow);
                            setFestSubEvents(mapped);
                            patchCacheSnapshot({ festSubEvents: mapped });
                        }
                        break;
                    }
                    case 'fest_galleries': {
                        const { data } = await supabase.from('fest_galleries').select('*');
                        if (data) {
                            const next: FestGalleries = { ...DEFAULT_FEST_GALLERIES };
                            for (const row of data as DbRow[]) {
                                const id = asString(row.id);
                                if (id === 'vectors' || id === 'kurukshetra' || id === 'rhythms') {
                                    next[id] = asStringArray(row.gallery);
                                }
                            }
                            setFestGalleries(next);
                            patchCacheSnapshot({ festGalleries: next });
                        }
                        break;
                    }
                    case 'toppers': {
                        const { data } = await supabase
                            .from('toppers')
                            .select('*')
                            .order('created_at', { ascending: true });
                        if (data) {
                            const mapped = sortAscendingByOrder((data as DbRow[]).map(mapTopperRow));
                            setToppers(mapped);
                            patchCacheSnapshot({ toppers: mapped });
                        }
                        break;
                    }
                    case 'domain_awards': {
                        const { data } = await supabase
                            .from('domain_awards')
                            .select('*')
                            .order('created_at', { ascending: true });
                        if (data) {
                            const mapped = sortAscendingByOrder((data as DbRow[]).map(mapDomainAwardRow));
                            setDomainAwards(mapped);
                            patchCacheSnapshot({ domainAwards: mapped });
                        }
                        break;
                    }
                    case 'home_config': {
                        const { data } = await supabase
                            .from('home_config')
                            .select('*')
                            .order('updated_at', { ascending: false })
                            .limit(1);
                        if (data && data.length > 0) {
                            const mapped = mapHomeConfigRow(data[0] as DbRow);
                            setHomeConfig(mapped);
                            patchCacheSnapshot({ homeConfig: mapped });
                        }
                        break;
                    }
                }
            } catch (err) {
                console.error(`Supabase Single-Table Refresh Error (${table}):`, err);
            }
        },
        [patchCacheSnapshot]
    );

    const refreshContent = useCallback(async () => {
        if (!isSupabaseConfigured || !supabase) return;
        if (inFlightRefreshRef.current) {
            return inFlightRefreshRef.current;
        }

        const client = supabase;
        const run = (async () => {
            lastCheckTimeRef.current = Date.now();
            try {
                const [evRes, tmRes, stRes, rsRes, prRes, npRes, hlRes, fsRes, fgRes, tpRes, daRes, hcRes] =
                    await Promise.all([
                        client.from('events').select('*').order('created_at', { ascending: false }),
                        client.from('team').select('*').order('created_at', { ascending: true }),
                        client.from('staff').select('*').order('created_at', { ascending: true }),
                        client.from('resources').select('*').order('created_at', { ascending: false }),
                        client.from('projects').select('*').order('created_at', { ascending: false }),
                        client.from('nptel').select('*').order('created_at', { ascending: false }),
                        client.from('highlights').select('*').order('created_at', { ascending: false }),
                        client.from('fest_sub_events').select('*').order('created_at', { ascending: false }),
                        client.from('fest_galleries').select('*'),
                        client.from('toppers').select('*').order('created_at', { ascending: true }),
                        client.from('domain_awards').select('*').order('created_at', { ascending: true }),
                        client
                            .from('home_config')
                            .select('*')
                            .order('updated_at', { ascending: false })
                            .limit(1),
                    ]);

                const nextSnapshot: ContentSnapshot = { ...snapshotRef.current };

                if (evRes.data) nextSnapshot.events = (evRes.data as DbRow[]).map(mapEventRow);
                if (tmRes.data) nextSnapshot.team = sortAscendingByOrder((tmRes.data as DbRow[]).map(mapTeamRow));
                if (stRes.data) nextSnapshot.staff = sortAscendingByOrder((stRes.data as DbRow[]).map(mapStaffRow));
                if (rsRes.data) nextSnapshot.resources = (rsRes.data as DbRow[]).map(mapResourceRow);
                if (prRes.data) nextSnapshot.projects = (prRes.data as DbRow[]).map(mapProjectRow);
                if (npRes.data) nextSnapshot.nptel = (npRes.data as DbRow[]).map(mapNptelRow);
                if (hlRes.data) nextSnapshot.highlights = (hlRes.data as DbRow[]).map(mapHighlightRow);
                if (fsRes.data) nextSnapshot.festSubEvents = (fsRes.data as DbRow[]).map(mapFestSubEventRow);
                if (fgRes.data) {
                    const galleries: FestGalleries = { ...DEFAULT_FEST_GALLERIES };
                    for (const row of fgRes.data as DbRow[]) {
                        const id = asString(row.id);
                        if (id === 'vectors' || id === 'kurukshetra' || id === 'rhythms') {
                            galleries[id] = asStringArray(row.gallery);
                        }
                    }
                    nextSnapshot.festGalleries = galleries;
                }
                if (tpRes.data) nextSnapshot.toppers = sortAscendingByOrder((tpRes.data as DbRow[]).map(mapTopperRow));
                if (daRes.data)
                    nextSnapshot.domainAwards = sortAscendingByOrder((daRes.data as DbRow[]).map(mapDomainAwardRow));
                if (hcRes.data && hcRes.data.length > 0) {
                    nextSnapshot.homeConfig = mapHomeConfigRow(hcRes.data[0] as DbRow);
                }

                applySnapshotToState(nextSnapshot);
                writeContentCache(nextSnapshot);
            } catch (err) {
                console.error('Supabase Live Refresh Error:', err);
            } finally {
                setSynced(true);
            }
        })();

        inFlightRefreshRef.current = run;
        try {
            await run;
        } finally {
            inFlightRefreshRef.current = null;
        }
    }, [applySnapshotToState]);

    useEffect(() => {
        let active = true;

        async function loadInitialContent() {
            const cached = readContentCache();
            if (cached && active) {
                applySnapshotToState(cached);
                setLoading(false);
            }

            if (!isSupabaseConfigured || !supabase) {
                if (active) {
                    setLoading(false);
                    setSynced(true);
                }
                return;
            }

            await refreshContent();
            if (active) {
                setLoading(false);
            }
        }

        void loadInitialContent();

        const handleIncomingSync = (raw: unknown) => {
            if (!raw || typeof raw !== 'object') return;
            const msg = raw as BroadcastSyncMessage;
            if (msg.type === 'SYNC_REFRESH') {
                void refreshContent();
            } else if (msg.type === 'PATCH') {
                applyRealtimePatch(msg.table, msg.eventType, msg.item, msg.id);
            } else if (msg.type === 'SET_STATE') {
                if (msg.table === 'team') {
                    const list = msg.data as TeamMember[];
                    setTeam(list);
                    patchCacheSnapshot({ team: list });
                } else if (msg.table === 'staff') {
                    const list = msg.data as StaffMember[];
                    setStaff(list);
                    patchCacheSnapshot({ staff: list });
                }
            }
        };

        let bc: BroadcastChannel | null = null;
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
            bc = new BroadcastChannel(LIVE_CHANNEL_NAME);
            bc.onmessage = (event) => handleIncomingSync(event.data);
        }

        const handleStorageSignal = (event: StorageEvent) => {
            if (event.key !== LIVE_SIGNAL_KEY || !event.newValue) return;
            try {
                handleIncomingSync(JSON.parse(event.newValue));
            } catch {
                // Ignore malformed storage signals
            }
        };

        const debounceTimers = new Map<SyncTableName, number>();
        let channel: RealtimeChannel | null = null;
        if (isSupabaseConfigured && supabase) {
            channel = supabase
                .channel('shaids-realtime-ultra')
                .on(
                    'postgres_changes',
                    { event: '*', schema: 'public' },
                    (payload: RealtimePostgresChangesPayload<DbRow>) => {
                        const table = payload.table as SyncTableName;
                        const eventType = payload.eventType;
                        const newRow = payload.new && Object.keys(payload.new).length > 0 ? payload.new : undefined;
                        const oldRecord = payload.old as Record<string, unknown> | undefined;
                        const oldId = oldRecord && typeof oldRecord.id === 'string' ? oldRecord.id : undefined;

                        applyRealtimePatch(table, eventType, newRow, oldId);

                        const existingTimer = debounceTimers.get(table);
                        if (existingTimer) window.clearTimeout(existingTimer);
                        const nextTimer = window.setTimeout(() => {
                            debounceTimers.delete(table);
                            void refreshSingleTable(table);
                        }, REALTIME_DEBOUNCE_MS);
                        debounceTimers.set(table, nextTimer);
                    }
                )
                .subscribe();
        }

        let heartbeatId: number | null = null;
        const startHeartbeat = () => {
            if (heartbeatId !== null || document.hidden) return;
            heartbeatId = window.setInterval(() => {
                if (!document.hidden) {
                    void refreshContent();
                }
            }, HEARTBEAT_INTERVAL_MS);
        };
        const stopHeartbeat = () => {
            if (heartbeatId !== null) {
                window.clearInterval(heartbeatId);
                heartbeatId = null;
            }
        };

        const throttledRevalidate = () => {
            if (document.hidden) return;
            const now = Date.now();
            if (now - lastCheckTimeRef.current >= FOCUS_THROTTLE_MS) {
                lastCheckTimeRef.current = now;
                void refreshContent();
            }
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopHeartbeat();
            } else {
                startHeartbeat();
                throttledRevalidate();
            }
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('storage', handleStorageSignal);
            window.addEventListener('focus', throttledRevalidate);
            window.addEventListener('online', throttledRevalidate);
            document.addEventListener('visibilitychange', handleVisibilityChange);
            startHeartbeat();
        }

        return () => {
            active = false;
            if (bc) bc.close();
            if (channel && supabase) void supabase.removeChannel(channel);
            debounceTimers.forEach((timerId) => window.clearTimeout(timerId));
            debounceTimers.clear();
            stopHeartbeat();
            if (typeof window !== 'undefined') {
                window.removeEventListener('storage', handleStorageSignal);
                window.removeEventListener('focus', throttledRevalidate);
                window.removeEventListener('online', throttledRevalidate);
                document.removeEventListener('visibilitychange', handleVisibilityChange);
            }
        };
    }, [applyRealtimePatch, applySnapshotToState, patchCacheSnapshot, refreshContent, refreshSingleTable]);

    const requireLiveDatabase = (): boolean => {
        if (!isSupabaseConfigured || !supabase) {
            toast.error('Live Supabase Database is not configured!');
            return false;
        }
        return true;
    };

    // --- SAVE / DELETE METHODS ---
    const saveEvent = useCallback(
        async (event: EventItem) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.events.find((e) => e.id === event.id);
                const validId = event.id && isValidUUID(event.id) ? event.id : existing ? existing.id : generateUUID();
                const payload = {
                    id: validId,
                    title: event.title,
                    description: event.description,
                    long_description: event.long_description || null,
                    date: event.date,
                    end_date: event.end_date || null,
                    time: event.time || null,
                    location: event.location,
                    image_url: event.image_url || null,
                    type: event.type || null,
                    category: event.category || null,
                    organizer: event.organizer || null,
                    brochure_url: event.brochure_url || null,
                    registration_url: event.registration_url || null,
                    has_registration: Boolean(event.has_registration),
                    is_past: Boolean(event.is_past),
                    gallery_images: event.gallery_images || [],
                    academic_year: event.academicYear || '2026-27',
                };
                const { error } = await supabase.from('events').upsert(payload).select();
                if (error) {
                    toast.error(`Error saving event: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia(
                        [existing.image_url, existing.brochure_url, ...(existing.gallery_images || [])],
                        [payload.image_url, payload.brochure_url, ...payload.gallery_images]
                    );
                }
                toast.success('Event saved successfully!');
                await refreshSingleTable('events');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteEvent = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.events.find((e) => e.id === id);
                const { error } = await supabase.from('events').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting event: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([
                        existing.image_url,
                        existing.brochure_url,
                        ...(existing.gallery_images || []),
                    ]);
                }
                toast.success('Event deleted!');
                await refreshSingleTable('events');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const saveTeamMember = useCallback(
        async (member: TeamMember) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const list = snapshotRef.current.team;
                const existing = list.find((m) => m.id === member.id);
                const validId =
                    member.id && isValidUUID(member.id) ? member.id : existing ? existing.id : generateUUID();
                const maxOrder = list.reduce((max, item) => Math.max(max, item.display_order || 0), 0);
                const nextOrder = existing
                    ? (member.display_order ?? existing.display_order ?? 0)
                    : (member.display_order ?? maxOrder + 1);
                const payload = {
                    id: validId,
                    name: member.name,
                    role: member.role,
                    category: member.category || 'Core Committee',
                    image_url: member.image_url || null,
                    github: member.github || null,
                    linkedin: member.linkedin || null,
                    instagram: member.instagram || null,
                    email: member.email || null,
                    bio: member.bio || null,
                    graduation_year: member.graduation_year || null,
                    skills: member.skills || [],
                    achievements: member.achievements || [],
                    academic_year: member.academicYear || '2026-27',
                    display_order: nextOrder,
                };
                const { error } = await supabase.from('team').upsert(payload);
                if (error) {
                    toast.error(`Error saving team member: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([existing.image_url], [payload.image_url]);
                }
                toast.success('Team member saved!');
                await refreshSingleTable('team');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteTeamMember = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.team.find((m) => m.id === id);
                const { error } = await supabase.from('team').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting team member: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([existing.image_url]);
                }
                toast.success('Team member deleted!');
                await refreshSingleTable('team');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const reorderTeamMembers = useCallback(
        async (reordered: TeamMember[]) => {
            try {
                const baseTime = Date.now() - reordered.length * 10_000;
                const updated = reordered.map((m, idx) => ({
                    ...m,
                    display_order: idx + 1,
                    created_at: new Date(baseTime + idx * 1000).toISOString(),
                }));
                setTeam(updated);
                patchCacheSnapshot({ team: updated });
                broadcastMessage({ type: 'SET_STATE', table: 'team', data: updated });

                if (isSupabaseConfigured && supabase) {
                    const upsertData = updated.map((m) => ({
                        id: m.id,
                        name: m.name,
                        role: m.role,
                        category: m.category || 'Core Committee',
                        image_url: m.image_url || null,
                        github: m.github || null,
                        linkedin: m.linkedin || null,
                        instagram: m.instagram || null,
                        email: m.email || null,
                        bio: m.bio || null,
                        graduation_year: m.graduation_year || null,
                        skills: m.skills || [],
                        achievements: m.achievements || [],
                        academic_year: m.academicYear || '2026-27',
                        display_order: m.display_order,
                        created_at: m.created_at,
                    }));
                    const { error } = await supabase.from('team').upsert(upsertData);
                    if (error) {
                        toast.error(`Error reordering team: ${error.message}`);
                        return;
                    }
                    await refreshSingleTable('team');
                    broadcastMessage({ type: 'SYNC_REFRESH' });
                }
            } catch (err) {
                console.error('Reorder error:', err);
            }
        },
        [broadcastMessage, patchCacheSnapshot, refreshSingleTable]
    );

    const saveStaffMember = useCallback(
        async (member: StaffMember) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const list = snapshotRef.current.staff;
                const existing = list.find((m) => m.id === member.id);
                const validId =
                    member.id && isValidUUID(member.id) ? member.id : existing ? existing.id : generateUUID();
                const maxOrder = list.reduce((max, item) => Math.max(max, item.display_order || 0), 0);
                const nextOrder = existing
                    ? (member.display_order ?? existing.display_order ?? 0)
                    : (member.display_order ?? maxOrder + 1);
                const payload = {
                    id: validId,
                    name: member.name,
                    designation: member.designation,
                    department: member.department || 'Artificial Intelligence & Data Science',
                    qualification: member.qualification || null,
                    expertise: member.expertise || [],
                    email: member.email || null,
                    image_url: member.image_url || null,
                    bio: member.bio || null,
                    display_order: nextOrder,
                };
                const { error } = await supabase.from('staff').upsert(payload);
                if (error) {
                    toast.error(`Error saving staff: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([existing.image_url], [payload.image_url]);
                }
                toast.success('Faculty saved!');
                await refreshSingleTable('staff');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteStaffMember = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.staff.find((m) => m.id === id);
                const { error } = await supabase.from('staff').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting faculty: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([existing.image_url]);
                }
                toast.success('Faculty deleted!');
                await refreshSingleTable('staff');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const reorderStaffMembers = useCallback(
        async (reordered: StaffMember[]) => {
            try {
                const baseTime = Date.now() - reordered.length * 10_000;
                const updated = reordered.map((m, idx) => ({
                    ...m,
                    display_order: idx + 1,
                    created_at: new Date(baseTime + idx * 1000).toISOString(),
                }));
                setStaff(updated);
                patchCacheSnapshot({ staff: updated });
                broadcastMessage({ type: 'SET_STATE', table: 'staff', data: updated });

                if (isSupabaseConfigured && supabase) {
                    const upsertData = updated.map((m) => ({
                        id: m.id,
                        name: m.name,
                        designation: m.designation,
                        department: m.department || 'Artificial Intelligence & Data Science',
                        qualification: m.qualification || null,
                        expertise: m.expertise || [],
                        email: m.email || null,
                        image_url: m.image_url || null,
                        bio: m.bio || null,
                        display_order: m.display_order,
                        created_at: m.created_at,
                    }));
                    const { error } = await supabase.from('staff').upsert(upsertData);
                    if (error) {
                        toast.error(`Error reordering faculty: ${error.message}`);
                        return;
                    }
                    await refreshSingleTable('staff');
                    broadcastMessage({ type: 'SYNC_REFRESH' });
                }
            } catch (err) {
                console.error('Reorder error:', err);
            }
        },
        [broadcastMessage, patchCacheSnapshot, refreshSingleTable]
    );

    const saveResource = useCallback(
        async (resource: ResourceItem) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.resources.find((r) => r.id === resource.id);
                const validId =
                    resource.id && isValidUUID(resource.id) ? resource.id : existing ? existing.id : generateUUID();
                const payload = {
                    id: validId,
                    title: resource.title,
                    description: resource.description || '',
                    category: resource.category,
                    link: resource.link,
                    tags: resource.tags || [],
                    author: resource.author || null,
                };
                const { error } = await supabase.from('resources').upsert(payload);
                if (error) {
                    toast.error(`Error saving resource: ${error.message}`);
                    return;
                }
                toast.success('Resource saved!');
                await refreshSingleTable('resources');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteResource = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const { error } = await supabase.from('resources').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting resource: ${error.message}`);
                    return;
                }
                toast.success('Resource deleted!');
                await refreshSingleTable('resources');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const saveProject = useCallback(
        async (project: ProjectItem) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.projects.find((p) => p.id === project.id);
                const validId =
                    project.id && isValidUUID(project.id) ? project.id : existing ? existing.id : generateUUID();
                const payload = {
                    id: validId,
                    title: project.title,
                    category: project.category || 'Healthcare & Deep Learning',
                    abstract: project.abstract || '',
                    team: project.team || [],
                    advisor: project.advisor || 'Prof. Suriya Kala A. V.',
                    tech_stack: project.techStack || [],
                    image: project.image || null,
                    gallery: project.gallery || [],
                    github: project.github || null,
                    demo: project.demo || null,
                    academic_year: project.academicYear || '2026-27',
                };
                const { error } = await supabase.from('projects').upsert(payload);
                if (error) {
                    toast.error(`Error saving project: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia(
                        [existing.image, ...(existing.gallery || [])],
                        [payload.image, ...payload.gallery]
                    );
                }
                toast.success('Project saved!');
                await refreshSingleTable('projects');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteProject = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.projects.find((p) => p.id === id);
                const { error } = await supabase.from('projects').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting project: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([existing.image, ...(existing.gallery || [])]);
                }
                toast.success('Project deleted!');
                await refreshSingleTable('projects');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const saveNptel = useCallback(
        async (item: NptelItem) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.nptel.find((n) => n.id === item.id);
                const validId = item.id && isValidUUID(item.id) ? item.id : existing ? existing.id : generateUUID();
                const payload = {
                    id: validId,
                    name: item.name,
                    course: item.course,
                    cert: item.cert || 'NPTEL Elite',
                    score: item.score || '85%',
                    year: item.year || 'TE AI & DS',
                    is_faculty: Boolean(item.isFaculty),
                    academic_year: item.academicYear || '2026-27',
                };
                const { error } = await supabase.from('nptel').upsert(payload);
                if (error) {
                    toast.error(`Error saving NPTEL record: ${error.message}`);
                    return;
                }
                toast.success('NPTEL record saved!');
                await refreshSingleTable('nptel');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteNptel = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const { error } = await supabase.from('nptel').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting NPTEL record: ${error.message}`);
                    return;
                }
                toast.success('NPTEL record deleted!');
                await refreshSingleTable('nptel');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const saveHighlight = useCallback(
        async (item: HighlightItem) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.highlights.find((h) => h.id === item.id);
                const validId = item.id && isValidUUID(item.id) ? item.id : existing ? existing.id : generateUUID();
                const payload = {
                    id: validId,
                    title: item.title,
                    category: item.category || 'National Level Hackathon',
                    team: item.team || 'Department Team',
                    location: item.location || 'National Center',
                    date: item.date || '2026',
                    description: item.description || '',
                    achievement: item.achievement || null,
                    image: item.image || null,
                    gallery: item.gallery || [],
                    academic_year: item.academicYear || '2026-27',
                };
                const { error } = await supabase.from('highlights').upsert(payload);
                if (error) {
                    toast.error(`Error saving highlight: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia(
                        [existing.image, ...(existing.gallery || [])],
                        [payload.image, ...payload.gallery]
                    );
                }
                toast.success('Highlight saved!');
                await refreshSingleTable('highlights');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteHighlight = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.highlights.find((h) => h.id === id);
                const { error } = await supabase.from('highlights').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting highlight: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([existing.image, ...(existing.gallery || [])]);
                }
                toast.success('Highlight deleted!');
                await refreshSingleTable('highlights');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const saveFestSubEvent = useCallback(
        async (subEvent: FestSubEvent) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.festSubEvents.find((f) => f.id === subEvent.id);
                const validId =
                    subEvent.id && isValidUUID(subEvent.id) ? subEvent.id : existing ? existing.id : generateUUID();
                const payload = {
                    id: validId,
                    fest_id: subEvent.festId,
                    title: subEvent.title,
                    organizer: subEvent.organizer || 'SHAIDS Committee',
                    winner: subEvent.winner || 'TBD',
                    runner_up: subEvent.runnerUp || 'TBD',
                    desc_text: subEvent.desc || '',
                    detailed_info: subEvent.detailedInfo || null,
                    image: subEvent.image || null,
                    event_gallery: subEvent.eventGallery || [],
                    academic_year: subEvent.academicYear || '2026-27',
                };
                const { error } = await supabase.from('fest_sub_events').upsert(payload);
                if (error) {
                    toast.error(`Error saving fest sub-event: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia(
                        [existing.image, ...(existing.eventGallery || [])],
                        [payload.image, ...payload.event_gallery]
                    );
                }
                toast.success('Fest Sub-Event saved!');
                await refreshSingleTable('fest_sub_events');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteFestSubEvent = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const existing = snapshotRef.current.festSubEvents.find((f) => f.id === id);
                const { error } = await supabase.from('fest_sub_events').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting fest sub-event: ${error.message}`);
                    return;
                }
                if (existing) {
                    await cleanupRemovedMedia([existing.image, ...(existing.eventGallery || [])]);
                }
                toast.success('Fest Sub-Event deleted!');
                await refreshSingleTable('fest_sub_events');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const saveFestGallery = useCallback(
        async (festId: 'vectors' | 'kurukshetra' | 'rhythms', gallery: string[]) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const oldGallery = snapshotRef.current.festGalleries[festId] || [];
                const { error } = await supabase
                    .from('fest_galleries')
                    .upsert({ id: festId, gallery, updated_at: new Date().toISOString() });
                if (error) {
                    toast.error(`Error saving fest gallery: ${error.message}`);
                    return;
                }
                await cleanupRemovedMedia(oldGallery, gallery);
                const nextGalleries = { ...snapshotRef.current.festGalleries, [festId]: gallery };
                setFestGalleries(nextGalleries);
                patchCacheSnapshot({ festGalleries: nextGalleries });
                toast.success(`${festId.toUpperCase()} fest gallery updated!`);
                await refreshSingleTable('fest_galleries');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, patchCacheSnapshot, refreshSingleTable]
    );

    const saveTopper = useCallback(
        async (item: TopperItem) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const list = snapshotRef.current.toppers;
                const existing = list.find((t) => t.id === item.id);
                const validId = item.id && isValidUUID(item.id) ? item.id : existing ? existing.id : generateUUID();
                const maxOrder = list.reduce((max, t) => Math.max(max, t.display_order || 0), 0);
                const payload = {
                    id: validId,
                    sem_type: item.semType,
                    year_batch: item.yearBatch,
                    rank: item.rank,
                    name: item.name,
                    sgpa: item.sgpa,
                    display_order: existing
                        ? (item.display_order ?? existing.display_order ?? 0)
                        : (item.display_order ?? maxOrder + 1),
                };
                const { error } = await supabase.from('toppers').upsert(payload);
                if (error) {
                    toast.error(`Error saving topper: ${error.message}`);
                    return;
                }
                toast.success('Academic topper record saved!');
                await refreshSingleTable('toppers');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteTopper = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const { error } = await supabase.from('toppers').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting topper: ${error.message}`);
                    return;
                }
                toast.success('Topper record deleted!');
                await refreshSingleTable('toppers');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const saveDomainAward = useCallback(
        async (item: DomainAwardItem) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const list = snapshotRef.current.domainAwards;
                const existing = list.find((d) => d.id === item.id);
                const validId = item.id && isValidUUID(item.id) ? item.id : existing ? existing.id : generateUUID();
                const maxOrder = list.reduce((max, d) => Math.max(max, d.display_order || 0), 0);
                const payload = {
                    id: validId,
                    title: item.title,
                    recipient: item.recipient,
                    domain: item.domain,
                    display_order: existing
                        ? (item.display_order ?? existing.display_order ?? 0)
                        : (item.display_order ?? maxOrder + 1),
                };
                const { error } = await supabase.from('domain_awards').upsert(payload);
                if (error) {
                    toast.error(`Error saving domain award: ${error.message}`);
                    return;
                }
                toast.success('Domain award saved!');
                await refreshSingleTable('domain_awards');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const deleteDomainAward = useCallback(
        async (id: string) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const { error } = await supabase.from('domain_awards').delete().eq('id', id);
                if (error) {
                    toast.error(`Error deleting domain award: ${error.message}`);
                    return;
                }
                toast.success('Domain award deleted!');
                await refreshSingleTable('domain_awards');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const updateHomeConfig = useCallback(
        async (config: HomeConfig) => {
            try {
                if (!requireLiveDatabase() || !supabase) return;
                const oldConfig = snapshotRef.current.homeConfig;
                const payload = {
                    id: 'default',
                    hero_headline: config.hero_headline,
                    hero_subtitle: config.hero_subtitle,
                    announcement_text: config.announcement_text,
                    about_text: config.about_text,
                    stat_members: config.stat_members,
                    stat_events: config.stat_events,
                    stat_workshops: config.stat_workshops,
                    image_events: config.image_events || null,
                    image_team: config.image_team || null,
                    image_resources: config.image_resources || null,
                    image_staff: config.image_staff || null,
                    updated_at: new Date().toISOString(),
                };
                const { error } = await supabase.from('home_config').upsert(payload);
                if (error) {
                    toast.error(`Error updating homepage config: ${error.message}`);
                    return;
                }
                await supabase.from('home_config').delete().eq('id', 'main');
                await cleanupRemovedMedia(
                    [oldConfig.image_events, oldConfig.image_team, oldConfig.image_resources, oldConfig.image_staff],
                    [payload.image_events, payload.image_team, payload.image_resources, payload.image_staff]
                );
                toast.success('Homepage details updated!');
                await refreshSingleTable('home_config');
                broadcastMessage({ type: 'SYNC_REFRESH' });
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [broadcastMessage, refreshSingleTable]
    );

    const contextValue = useMemo<ContentContextType>(
        () => ({
            events,
            team,
            staff,
            resources,
            projects,
            nptel,
            highlights,
            festSubEvents,
            festGalleries,
            toppers,
            domainAwards,
            homeConfig,
            academicYear,
            setAcademicYear,
            loading,
            synced,
            refreshContent,
            saveEvent,
            deleteEvent,
            saveTeamMember,
            deleteTeamMember,
            reorderTeamMembers,
            saveStaffMember,
            deleteStaffMember,
            reorderStaffMembers,
            saveResource,
            deleteResource,
            saveProject,
            deleteProject,
            saveNptel,
            deleteNptel,
            saveHighlight,
            deleteHighlight,
            saveFestSubEvent,
            deleteFestSubEvent,
            saveFestGallery,
            saveTopper,
            deleteTopper,
            saveDomainAward,
            deleteDomainAward,
            updateHomeConfig,
        }),
        [
            events,
            team,
            staff,
            resources,
            projects,
            nptel,
            highlights,
            festSubEvents,
            festGalleries,
            toppers,
            domainAwards,
            homeConfig,
            academicYear,
            loading,
            synced,
            refreshContent,
            saveEvent,
            deleteEvent,
            saveTeamMember,
            deleteTeamMember,
            reorderTeamMembers,
            saveStaffMember,
            deleteStaffMember,
            reorderStaffMembers,
            saveResource,
            deleteResource,
            saveProject,
            deleteProject,
            saveNptel,
            deleteNptel,
            saveHighlight,
            deleteHighlight,
            saveFestSubEvent,
            deleteFestSubEvent,
            saveFestGallery,
            saveTopper,
            deleteTopper,
            saveDomainAward,
            deleteDomainAward,
            updateHomeConfig,
        ]
    );

    return <ContentContext.Provider value={contextValue}>{children}</ContentContext.Provider>;
}

export function useContent() {
    const context = useContext(ContentContext);
    if (!context) {
        throw new Error('useContent must be used within a ContentProvider');
    }
    return context;
}

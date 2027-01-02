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
import {
    asString,
    asStringArray,
    DEFAULT_FEST_GALLERIES,
    DEFAULT_HOME_CONFIG,
    EMPTY_SNAPSHOT,
    isEventCompleted,
    mapDomainAwardRow,
    mapEventRow,
    mapFestSubEventRow,
    mapHighlightRow,
    mapHomeConfigRow,
    mapNptelRow,
    mapProjectRow,
    mapResourceRow,
    mapStaffRow,
    mapTeamRow,
    mapTopperRow,
    parseHeroCarousel,
    sortAscendingByOrder,
    type AcademicYear,
    type ContentSnapshot,
    type DbRow,
    type DomainAwardItem,
    type EventItem,
    type FestGalleries,
    type FestSubEvent,
    type HighlightItem,
    type HomeConfig,
    type NptelItem,
    type ProjectItem,
    type ResourceItem,
    type StaffMember,
    type TeamMember,
    type TopperItem,
} from '@/lib/content-types';
import { DEFAULT_ACADEMIC_YEAR, getErrorMessage } from '@/lib/utils';
import { toast } from 'sonner';

export {
    DEFAULT_FEST_GALLERIES,
    DEFAULT_HOME_CONFIG,
    isEventCompleted,
    type AcademicYear,
    type ContentSnapshot,
    type DomainAwardItem,
    type EventItem,
    type FestGalleries,
    type FestSubEvent,
    type HighlightItem,
    type HomeConfig,
    type NptelItem,
    type ProjectItem,
    type ResourceItem,
    type StaffMember,
    type TeamMember,
    type TopperItem,
};

const CONTENT_CACHE_KEY = 'shaids_content_cache_v2';
const LIVE_SIGNAL_KEY = 'shaids_live_signal';
const LIVE_CHANNEL_NAME = 'shaids-live-sync';
const ADMIN_FOCUS_THROTTLE_MS = 15_000;
const PUBLIC_FOCUS_THROTTLE_MS = 300_000;
const HEARTBEAT_INTERVAL_MS = 30_000;
const REALTIME_DEBOUNCE_MS = 150;
const REALTIME_IDLE_CONNECT_MS = 350;
const IDLE_CACHE_WRITE_DELAY_MS = 1200;

function requireLiveDatabase(): boolean {
    if (!isSupabaseConfigured || !supabase) {
        toast.error('Live Supabase Database is not configured!');
        return false;
    }
    return true;
}

function scheduleIdleTask(fn: () => void, timeoutMs: number): () => void {
    if (typeof window === 'undefined') return () => {};
    const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (handle: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
        const handle = win.requestIdleCallback(fn, { timeout: timeoutMs });
        return () => win.cancelIdleCallback?.(handle);
    }
    const timerId = window.setTimeout(fn, Math.min(timeoutMs, 1000));
    return () => window.clearTimeout(timerId);
}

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

const CACHE_TAG_BY_TABLE: Record<SyncTableName, string> = {
    events: 'content:events',
    team: 'content:team',
    staff: 'content:staff',
    resources: 'content:resources',
    projects: 'content:achievements',
    nptel: 'content:achievements',
    highlights: 'content:achievements',
    toppers: 'content:achievements',
    domain_awards: 'content:achievements',
    fest_sub_events: 'content:fests',
    fest_galleries: 'content:fests',
    home_config: 'content:home_config',
};

type BroadcastSyncMessage =
    | { type: 'SYNC_REFRESH'; table?: SyncTableName; ts?: number }
    | {
          type: 'PATCH';
          table: SyncTableName;
          eventType: 'INSERT' | 'UPDATE' | 'DELETE';
          item?: Record<string, unknown>;
          id?: string;
          ts?: number;
      }
    | { type: 'SET_STATE'; table: 'team' | 'staff'; data: TeamMember[] | StaffMember[]; ts?: number };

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
    setPollingEnabled: (enabled: boolean) => void;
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

export function ContentProvider({
    children,
    initialData,
}: {
    children: React.ReactNode;
    initialData?: ContentSnapshot;
}) {
    const seed = initialData ?? EMPTY_SNAPSHOT;
    const [academicYear, setAcademicYear] = useState<AcademicYear>(DEFAULT_ACADEMIC_YEAR);
    const [pollingEnabled, setPollingEnabled] = useState(false);
    const [events, setEvents] = useState<EventItem[]>(seed.events);
    const [team, setTeam] = useState<TeamMember[]>(seed.team);
    const [staff, setStaff] = useState<StaffMember[]>(seed.staff);
    const [resources, setResources] = useState<ResourceItem[]>(seed.resources);
    const [projects, setProjects] = useState<ProjectItem[]>(seed.projects);
    const [nptel, setNptel] = useState<NptelItem[]>(seed.nptel);
    const [highlights, setHighlights] = useState<HighlightItem[]>(seed.highlights);
    const [festSubEvents, setFestSubEvents] = useState<FestSubEvent[]>(seed.festSubEvents);
    const [festGalleries, setFestGalleries] = useState<FestGalleries>(seed.festGalleries);
    const [toppers, setToppers] = useState<TopperItem[]>(seed.toppers);
    const [domainAwards, setDomainAwards] = useState<DomainAwardItem[]>(seed.domainAwards);
    const [homeConfig, setHomeConfig] = useState<HomeConfig>(seed.homeConfig);
    const [loading, setLoading] = useState(!initialData);
    const [synced, setSynced] = useState(Boolean(initialData));

    const snapshotRef = useRef<ContentSnapshot>(seed);
    const hasInitialDataRef = useRef<boolean>(Boolean(initialData));
    const pollingEnabledRef = useRef<boolean>(false);
    const realtimeSubscribedRef = useRef<boolean>(false);
    const inFlightRefreshRef = useRef<Promise<void> | null>(null);
    const lastCheckTimeRef = useRef<number>(0);
    const cancelPendingCacheWriteRef = useRef<(() => void) | null>(null);

    const scheduleCacheWrite = useCallback((snapshot: ContentSnapshot) => {
        cancelPendingCacheWriteRef.current?.();
        cancelPendingCacheWriteRef.current = scheduleIdleTask(() => {
            cancelPendingCacheWriteRef.current = null;
            writeContentCache(snapshot);
        }, IDLE_CACHE_WRITE_DELAY_MS);
    }, []);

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

    const patchCacheSnapshot = useCallback(
        (partial: Partial<ContentSnapshot>) => {
            const next: ContentSnapshot = {
                ...snapshotRef.current,
                ...partial,
            };
            snapshotRef.current = next;
            scheduleCacheWrite(next);
        },
        [scheduleCacheWrite]
    );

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
                    if (targetId === 'vectors' || targetId === 'kurukshetra' || targetId === 'rhythms') {
                        if (eventType === 'DELETE' || row) {
                            setFestGalleries((prev) => {
                                const next: FestGalleries = {
                                    ...prev,
                                    [targetId]: eventType === 'DELETE' ? [] : asStringArray(row?.gallery),
                                };
                                patchCacheSnapshot({ festGalleries: next });
                                return next;
                            });
                        }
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
                scheduleCacheWrite(nextSnapshot);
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
    }, [applySnapshotToState, scheduleCacheWrite]);

    useEffect(() => {
        pollingEnabledRef.current = pollingEnabled;
    }, [pollingEnabled]);

    useEffect(() => {
        let active = true;

        async function loadInitialContent() {
            if (hasInitialDataRef.current) {
                lastCheckTimeRef.current = Date.now();
                if (active) {
                    setLoading(false);
                    setSynced(true);
                }
                return;
            }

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
                if (msg.table) {
                    void refreshSingleTable(msg.table);
                } else {
                    void refreshContent();
                }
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
        let cancelRealtimeInit: (() => void) | null = null;

        const scheduleFallbackRefresh = (table: SyncTableName) => {
            const existingTimer = debounceTimers.get(table);
            if (existingTimer) window.clearTimeout(existingTimer);
            const nextTimer = window.setTimeout(() => {
                debounceTimers.delete(table);
                void refreshSingleTable(table);
            }, REALTIME_DEBOUNCE_MS);
            debounceTimers.set(table, nextTimer);
        };

        const connectRealtime = () => {
            if (!active || !isSupabaseConfigured || !supabase || channel) return;
            channel = supabase
                .channel('shaids-realtime-ultra')
                .on(
                    'postgres_changes',
                    { event: '*', schema: 'public' },
                    (payload: RealtimePostgresChangesPayload<DbRow>) => {
                        const table = payload.table as SyncTableName;
                        const eventType = payload.eventType;
                        const newRow: DbRow | undefined =
                            payload.new && Object.keys(payload.new).length > 0
                                ? (payload.new as DbRow)
                                : undefined;
                        const oldRecord = payload.old as Record<string, unknown> | undefined;
                        const oldId = oldRecord && typeof oldRecord.id === 'string' ? oldRecord.id : undefined;

                        applyRealtimePatch(table, eventType, newRow, oldId);

                        // Apply full Realtime row payloads in-memory with zero extra REST egress;
                        // only refetch the table when a payload arrives incomplete.
                        const hasCompleteRow =
                            eventType === 'DELETE'
                                ? Boolean(oldId)
                                : Boolean(
                                      newRow &&
                                          typeof newRow.id === 'string' &&
                                          (table !== 'fest_galleries' || Array.isArray(newRow.gallery))
                                  );

                        if (!hasCompleteRow) {
                            scheduleFallbackRefresh(table);
                        }
                    }
                )
                .subscribe((status) => {
                    realtimeSubscribedRef.current = status === 'SUBSCRIBED';
                    if (
                        active &&
                        (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED')
                    ) {
                        realtimeSubscribedRef.current = false;
                    }
                });
        };

        if (isSupabaseConfigured && supabase) {
            if (hasInitialDataRef.current) {
                cancelRealtimeInit = scheduleIdleTask(connectRealtime, REALTIME_IDLE_CONNECT_MS);
            } else {
                connectRealtime();
            }
        }

        const throttledRevalidate = () => {
            if (document.hidden) return;
            if (!channel && isSupabaseConfigured && supabase) {
                connectRealtime();
            }
            const throttleMs = pollingEnabledRef.current
                ? ADMIN_FOCUS_THROTTLE_MS
                : PUBLIC_FOCUS_THROTTLE_MS;
            const now = Date.now();
            if (now - lastCheckTimeRef.current >= throttleMs) {
                lastCheckTimeRef.current = now;
                void refreshContent();
            }
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('storage', handleStorageSignal);
            window.addEventListener('focus', throttledRevalidate);
            window.addEventListener('online', throttledRevalidate);
        }

        return () => {
            active = false;
            realtimeSubscribedRef.current = false;
            cancelPendingCacheWriteRef.current?.();
            cancelPendingCacheWriteRef.current = null;
            cancelRealtimeInit?.();
            if (bc) bc.close();
            if (channel && supabase) void supabase.removeChannel(channel);
            debounceTimers.forEach((timerId) => window.clearTimeout(timerId));
            debounceTimers.clear();
            if (typeof window !== 'undefined') {
                window.removeEventListener('storage', handleStorageSignal);
                window.removeEventListener('focus', throttledRevalidate);
                window.removeEventListener('online', throttledRevalidate);
            }
        };
    }, [applyRealtimePatch, applySnapshotToState, patchCacheSnapshot, refreshContent, refreshSingleTable]);

    // 30s background heartbeat polling is opt-in (active only inside /admin via AdminShell)
    useEffect(() => {
        if (!pollingEnabled || !isSupabaseConfigured || !supabase) return;

        let heartbeatId: number | null = null;
        const startHeartbeat = () => {
            if (heartbeatId !== null || document.hidden) return;
            heartbeatId = window.setInterval(() => {
                // Only fall back to 30s polling when Realtime WebSocket is disconnected
                if (!document.hidden && !realtimeSubscribedRef.current) {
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
        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopHeartbeat();
            } else {
                startHeartbeat();
                const now = Date.now();
                if (now - lastCheckTimeRef.current >= ADMIN_FOCUS_THROTTLE_MS) {
                    lastCheckTimeRef.current = now;
                    void refreshContent();
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        startHeartbeat();

        return () => {
            stopHeartbeat();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [pollingEnabled, refreshContent]);

    const notifyServerMutation = useCallback(
        async (
            table: SyncTableName,
            action: 'INSERT' | 'UPDATE' | 'DELETE' | 'REORDER',
            summary: string,
            recordId?: string
        ) => {
            if (!isSupabaseConfigured || !supabase) return;
            try {
                const { data } = await supabase.auth.getSession();
                const session = data.session;
                if (!session) return;

                const actorName =
                    (typeof session.user.user_metadata?.full_name === 'string' &&
                        session.user.user_metadata.full_name) ||
                    (typeof session.user.user_metadata?.display_name === 'string' &&
                        session.user.user_metadata.display_name) ||
                    session.user.email ||
                    null;

                await Promise.allSettled([
                    supabase.from('audit_logs').insert({
                        actor_id: session.user.id,
                        actor_email: session.user.email || 'vedantmahamunkar@acpce.ac.in',
                        actor_name: actorName,
                        action,
                        table_name: table,
                        record_id: recordId ?? null,
                        summary,
                    }),
                    fetch('/api/revalidate', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${session.access_token}`,
                        },
                        body: JSON.stringify({
                            tags: ['content:all', CACHE_TAG_BY_TABLE[table]],
                        }),
                    }),
                ]);
            } catch {
                // Non-blocking best-effort cache revalidation and audit logging
            }
        },
        []
    );

    const finalizeMutation = useCallback(
        async (
            table: SyncTableName,
            action: 'INSERT' | 'UPDATE' | 'DELETE' | 'REORDER',
            summary: string,
            recordId?: string
        ) => {
            await refreshSingleTable(table);
            broadcastMessage({ type: 'SYNC_REFRESH', table });
            void notifyServerMutation(table, action, summary, recordId);
        },
        [broadcastMessage, notifyServerMutation, refreshSingleTable]
    );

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
                await finalizeMutation('events', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Created'} event "${payload.title}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('events', 'DELETE', `Deleted event "${existing?.title || id}"`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('team', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} team member "${payload.name}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('team', 'DELETE', `Removed team member "${existing?.name || id}"`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                    await finalizeMutation('team', 'REORDER', `Reordered ${updated.length} team members`);
                }
            } catch (err) {
                console.error('Reorder error:', err);
            }
        },
        [broadcastMessage, finalizeMutation, patchCacheSnapshot]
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
                await finalizeMutation('staff', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} faculty "${payload.name}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('staff', 'DELETE', `Removed faculty "${existing?.name || id}"`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                    await finalizeMutation('staff', 'REORDER', `Reordered ${updated.length} faculty members`);
                }
            } catch (err) {
                console.error('Reorder error:', err);
            }
        },
        [broadcastMessage, finalizeMutation, patchCacheSnapshot]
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
                await finalizeMutation('resources', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} resource "${payload.title}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('resources', 'DELETE', `Deleted resource ${id}`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('projects', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} project "${payload.title}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('projects', 'DELETE', `Deleted project "${existing?.title || id}"`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('nptel', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} NPTEL record "${payload.name}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('nptel', 'DELETE', `Deleted NPTEL record ${id}`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('highlights', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} highlight "${payload.title}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('highlights', 'DELETE', `Deleted highlight "${existing?.title || id}"`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('fest_sub_events', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} fest sub-event "${payload.title}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('fest_sub_events', 'DELETE', `Deleted fest sub-event "${existing?.title || id}"`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('fest_galleries', 'UPDATE', `Updated ${festId} fest gallery (${gallery.length} photos)`, festId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation, patchCacheSnapshot]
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
                await finalizeMutation('toppers', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} topper "${payload.name}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('toppers', 'DELETE', `Deleted topper record ${id}`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('domain_awards', existing ? 'UPDATE' : 'INSERT', `${existing ? 'Updated' : 'Added'} domain award "${payload.title}"`, validId);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                await finalizeMutation('domain_awards', 'DELETE', `Deleted domain award ${id}`, id);
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
                    [
                        oldConfig.image_events,
                        oldConfig.image_team,
                        oldConfig.image_resources,
                        oldConfig.image_staff,
                        ...parseHeroCarousel(oldConfig.about_text).map((s) => s.image_url),
                    ],
                    [
                        payload.image_events,
                        payload.image_team,
                        payload.image_resources,
                        payload.image_staff,
                        ...parseHeroCarousel(payload.about_text).map((s) => s.image_url),
                    ]
                );
                toast.success('Homepage details updated!');
                await finalizeMutation('home_config', 'UPDATE', 'Updated homepage configuration', 'default');
            } catch (err: unknown) {
                toast.error(`Error: ${getErrorMessage(err)}`);
            }
        },
        [finalizeMutation]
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
            setPollingEnabled,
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

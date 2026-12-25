'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  Activity, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, Circle, Disc3, Fingerprint, Flame,
  Gamepad2, GraduationCap, Layers3, ListChecks, LockKeyhole, LogIn, LogOut,
  Music2, Palette, Plus, Search, Settings2, ShieldCheck, Sparkles, Star,
  Target, Timer,
  Trophy, Upload, UserRound, Smartphone, Volume2, X, Zap
} from 'lucide-react';
import { ROADMAP, ROADMAP_GROUPS, TOTAL_ESTIMATED_HOURS, type RoadmapGroup, type RoadmapStage } from '@/lib/roadmap';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

type StageStatus = 'not_started' | 'in_progress' | 'completed';
type ThemeChoice = 'light' | 'dark' | 'dua-lipa' | 'prison-break';
type View = 'overview' | 'roadmap' | 'calendar' | 'settings' | 'music' | 'escape';
type ProgressRecord = { status: StageStatus; completed_items: string[]; updated_at?: string };
type ProgressMap = Record<string, ProgressRecord>;
type StudySession = { id: string; topic_id: string | null; session_date: string; duration_minutes: number; note: string; created_at?: string };
type Settings = { start_date: string; weekly_target_hours: number; display_name: string; theme: ThemeChoice };
type LocalMusicTrack = { id: string; name: string; url: string; size: number };
type Snapshot = { progress: ProgressMap; sessions: StudySession[]; settings: Settings };

const STORAGE_KEY = 'dsa-quest-progress-v1';
const DEFAULT_SETTINGS: Settings = { start_date: '', weekly_target_hours: 8, display_name: 'PLAYER ONE', theme: 'light' };
const GROUP_FILTERS: Array<'ALL' | RoadmapGroup> = ['ALL', ...ROADMAP_GROUPS];

function localISODate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDate(date: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!date) return 'NOT SET';
  const [y, m, d] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('en-IN', options).format(new Date(y, m - 1, d));
}

function dateAdd(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function stageItemId(stageId: string, index: number) {
  return `${stageId}:${index}`;
}

function stageProgress(stage: RoadmapStage, progress: ProgressMap) {
  const record = progress[stage.id];
  const completed = record?.completed_items?.length ?? 0;
  const percent = stage.items.length ? Math.round((completed / stage.items.length) * 100) : 0;
  const status: StageStatus = percent === 100 ? 'completed' : record?.status === 'in_progress' || completed > 0 ? 'in_progress' : 'not_started';
  return { completed, percent, status };
}

function themeName(theme: ThemeChoice) {
  return ({ light: 'CLASSIC LIGHT', dark: 'NIGHT MODE', 'dua-lipa': 'DUA LIPA · RADICAL OPTIMISM', 'prison-break': 'PRISON BREAK · FOX RIVER' } as const)[theme];
}

function friendlySignInError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('provider') || message.includes('unsupported')) {
    return 'That sign-in option is not available yet. Try another way to enter.';
  }
  if (message.includes('phone') || message.includes('sms') || message.includes('otp')) {
    return 'We could not send or verify that code. Check the number and try again.';
  }
  return 'We could not complete sign-in. Please try again.';
}

function calcStreak(sessions: StudySession[]) {
  const days = new Set(sessions.map((session) => session.session_date));
  let cursor = new Date();
  const today = localISODate(cursor);
  if (!days.has(today)) cursor = dateAdd(cursor, -1);
  let streak = 0;
  while (days.has(localISODate(cursor))) {
    streak += 1;
    cursor = dateAdd(cursor, -1);
  }
  return streak;
}

function PixelAvatar() {
  return (
    <svg className="pixel-avatar" viewBox="0 0 220 190" role="img" aria-label="Blocky game avatar illustration">
      <ellipse cx="113" cy="172" rx="70" ry="10" fill="#161728" opacity=".2" />
      <path d="M45 145 57 96 85 82 139 82 165 99 180 145 150 162 73 162Z" fill="#5965F4" stroke="#17182D" strokeWidth="7" strokeLinejoin="round" />
      <path d="M75 95 91 72 133 72 151 96 137 118 91 118Z" fill="#B9FF68" stroke="#17182D" strokeWidth="7" strokeLinejoin="round" />
      <rect x="78" y="24" width="72" height="62" rx="8" fill="#F8C69A" stroke="#17182D" strokeWidth="7" />
      <path d="M73 37 82 17 119 9 153 24 158 43 143 39 129 27 94 39Z" fill="#22243A" stroke="#17182D" strokeWidth="7" strokeLinejoin="round" />
      <rect x="95" y="49" width="10" height="10" rx="2" fill="#17182D" />
      <rect x="126" y="49" width="10" height="10" rx="2" fill="#17182D" />
      <path d="M104 69 124 69" stroke="#D46C70" strokeWidth="5" strokeLinecap="round" />
      <path d="M46 113 25 130 32 153 62 140" fill="#F8C69A" stroke="#17182D" strokeWidth="7" strokeLinejoin="round" />
      <path d="M165 111 193 124 188 148 163 140" fill="#F8C69A" stroke="#17182D" strokeWidth="7" strokeLinejoin="round" />
      <path d="M78 157 72 181 99 181 108 159M143 158 151 181 178 181 164 151" fill="#2C3158" stroke="#17182D" strokeWidth="7" strokeLinejoin="round" />
      <path d="m167 18 8 14 16 2-12 11 3 16-15-8-14 8 3-16-12-11 16-2Z" fill="#FFCB45" stroke="#17182D" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="35" cy="43" r="8" fill="#FF6FAE" />
      <circle cx="187" cy="91" r="6" fill="#35D5FF" />
    </svg>
  );
}

function StatusPill({ status }: { status: StageStatus }) {
  const label = status === 'completed' ? 'CLEARED' : status === 'in_progress' ? 'IN PROGRESS' : 'NOT STARTED';
  return <span className={`status-pill status-${status}`}>{label}</span>;
}

export default function QuestApp() {
  const [view, setView] = useState<View>('overview');
  const [progress, setProgress] = useState<ProgressMap>({});
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [supabase, setSupabase] = useState<ReturnType<typeof createSupabaseBrowserClient>>(null);
  const [user, setUser] = useState<User | null>(null);
  const [notice, setNotice] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [authScreen, setAuthScreen] = useState<'choices' | 'phone'>('choices');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [phoneStep, setPhoneStep] = useState<'number' | 'code'>('number');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [profileDraft, setProfileDraft] = useState('PLAYER ONE');
  const [musicTracks, setMusicTracks] = useState<LocalMusicTrack[]>([]);
  const [activeTrackId, setActiveTrackId] = useState('');
  const [musicError, setMusicError] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const musicUrlsRef = useRef<string[]>([]);
  const [openStageId, setOpenStageId] = useState('strings');
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'ALL' | RoadmapGroup>('ALL');
  const [calendarMonth, setCalendarMonth] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionDate, setSessionDate] = useState('');
  const [sessionTopic, setSessionTopic] = useState('strings');
  const [sessionMinutes, setSessionMinutes] = useState('45');
  const [sessionNote, setSessionNote] = useState('');

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const saved = JSON.parse(raw) as Partial<Snapshot>;
        setProgress(saved.progress ?? {});
        setSessions(saved.sessions ?? []);
        setSettings({ ...DEFAULT_SETTINGS, ...saved.settings, start_date: saved.settings?.start_date || localISODate(), display_name: saved.settings?.display_name || DEFAULT_SETTINGS.display_name, theme: saved.settings?.theme || 'light' });
      } catch {
        setSettings({ ...DEFAULT_SETTINGS, start_date: localISODate() });
      }
    } else {
      setSettings({ ...DEFAULT_SETTINGS, start_date: localISODate() });
    }
    setCalendarMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    setSelectedDate(localISODate());
    setSessionDate(localISODate());
    setReady(true);
  }, []);

  useEffect(() => {
    setProfileDraft(settings.display_name || 'PLAYER ONE');
  }, [settings.display_name]);

  useEffect(() => {
    if (!ready) return;
    const snapshot: Snapshot = { progress, sessions, settings };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [progress, sessions, settings, ready]);

  useEffect(() => {
    setSupabase(createSupabaseBrowserClient());
  }, []);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    }).catch(() => {
      // Guest mode remains available even if account lookup is temporarily unavailable.
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setShowAuth(false);
      setAuthScreen('choices');
    });
    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !user || !ready) return;
    let cancelled = false;
    const loadAccountData = async () => {
      const [progressResult, sessionsResult, settingsResult] = await Promise.all([
        supabase.from('roadmap_progress').select('topic_id,status,completed_items,updated_at').eq('user_id', user.id),
        supabase.from('study_sessions').select('id,topic_id,session_date,duration_minutes,note,created_at').eq('user_id', user.id).order('session_date', { ascending: true }),
        supabase.from('roadmap_settings').select('start_date,weekly_target_hours,display_name,theme').eq('user_id', user.id).maybeSingle(),
      ]);
      if (cancelled) return;
      const error = progressResult.error || sessionsResult.error || settingsResult.error;
      if (error) {
        setNotice('Your account could not be loaded just now. Your saved progress on this device is still available.');
        return;
      }

      const remoteProgress = progressResult.data ?? [];
      const remoteSessions = sessionsResult.data ?? [];
      const remoteSettings = settingsResult.data;

      if (remoteProgress.length === 0 && Object.keys(progress).length > 0) {
        const rows = Object.entries(progress).map(([topic_id, row]) => ({ user_id: user.id, topic_id, status: row.status, completed_items: row.completed_items, updated_at: row.updated_at ?? new Date().toISOString() }));
        const upload = await supabase.from('roadmap_progress').upsert(rows, { onConflict: 'user_id,topic_id' });
        if (upload.error) {
          setNotice('Your progress could not be saved to your account. Your device copy is still available.'); return;
        }
      } else {
        const mapped: ProgressMap = {};
        remoteProgress.forEach((row) => { mapped[row.topic_id] = { status: row.status as StageStatus, completed_items: row.completed_items ?? [], updated_at: row.updated_at }; });
        setProgress(mapped);
      }

      if (remoteSessions.length === 0 && sessions.length > 0) {
        const rows = sessions.map((row) => ({ id: row.id, user_id: user.id, topic_id: row.topic_id, session_date: row.session_date, duration_minutes: row.duration_minutes, note: row.note }));
        const upload = await supabase.from('study_sessions').upsert(rows, { onConflict: 'id' });
        if (upload.error) {
          setNotice('Your study log could not be saved to your account. Your device copy is still available.'); return;
        }
      } else {
        setSessions(remoteSessions.map((row) => ({ id: row.id, topic_id: row.topic_id, session_date: row.session_date, duration_minutes: row.duration_minutes, note: row.note ?? '', created_at: row.created_at })));
      }

      if (remoteSettings) {
        setSettings({ start_date: remoteSettings.start_date, weekly_target_hours: Number(remoteSettings.weekly_target_hours) || 8, display_name: remoteSettings.display_name || String(user.user_metadata?.display_name || user.email?.split('@')[0] || 'PLAYER ONE'), theme: (['light', 'dark', 'dua-lipa', 'prison-break'].includes(remoteSettings.theme) ? remoteSettings.theme : 'light') as ThemeChoice });
      } else {
        const upload = await supabase.from('roadmap_settings').upsert({ user_id: user.id, start_date: settings.start_date || localISODate(), weekly_target_hours: settings.weekly_target_hours, display_name: settings.display_name || String(user.user_metadata?.display_name || user.email?.split('@')[0] || 'PLAYER ONE'), theme: settings.theme || 'light' }, { onConflict: 'user_id' });
        if (upload.error) {
          setNotice('Your profile settings could not be saved to your account. Your device copy is still available.'); return;
        }
      }
    };
    void loadAccountData();
    return () => { cancelled = true; };
    // Load account data once when a signed-in user becomes available. The initial local snapshot is intentionally captured here for first-time migration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, user?.id, ready]);

  const saveProgress = useCallback(async (stage: RoadmapStage, completedItems: string[], status: StageStatus) => {
    const record: ProgressRecord = { status, completed_items: completedItems, updated_at: new Date().toISOString() };
    setProgress((current) => ({ ...current, [stage.id]: record }));
    if (supabase && user) {
      const { error } = await supabase.from('roadmap_progress').upsert({ user_id: user.id, topic_id: stage.id, status, completed_items: completedItems, updated_at: record.updated_at }, { onConflict: 'user_id,topic_id' });
      if (error) setNotice('That change could not be saved to your account. Your device copy is still available.');
    }
  }, [supabase, user]);

  const setStageStatus = (stage: RoadmapStage, status: StageStatus) => {
    const existing = progress[stage.id]?.completed_items ?? [];
    const all = stage.items.map((_, index) => stageItemId(stage.id, index));
    const nextItems = status === 'completed' ? all : status === 'not_started' ? [] : existing;
    void saveProgress(stage, nextItems, status);
  };

  const toggleChecklistItem = (stage: RoadmapStage, index: number) => {
    const current = progress[stage.id]?.completed_items ?? [];
    const id = stageItemId(stage.id, index);
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    const uniqueNext = [...new Set(next)];
    const status: StageStatus = uniqueNext.length === stage.items.length ? 'completed' : uniqueNext.length > 0 ? 'in_progress' : 'not_started';
    void saveProgress(stage, uniqueNext, status);
  };

  const updateSettings = async (patch: Partial<Settings>): Promise<boolean> => {
    const next = { ...settings, ...patch };
    setSettings(next);
    if (supabase && user) {
      const { error } = await supabase.from('roadmap_settings').upsert({ user_id: user.id, start_date: next.start_date, weekly_target_hours: next.weekly_target_hours, display_name: next.display_name, theme: next.theme }, { onConflict: 'user_id' });
      if (error) { setNotice('Those settings could not be saved to your account. Your device copy is still available.'); return false; }
    }
    return true;
  };

  const addStudySession = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const minutes = Number(sessionMinutes);
    if (!sessionDate || !Number.isFinite(minutes) || minutes < 1 || minutes > 1440) {
      setNotice('ENTER A VALID DATE AND A STUDY DURATION BETWEEN 1 AND 1440 MINUTES.');
      return;
    }
    const newSession: StudySession = { id: crypto.randomUUID(), topic_id: sessionTopic || null, session_date: sessionDate, duration_minutes: minutes, note: sessionNote.trim() };
    setSessions((current) => [...current, newSession].sort((a, b) => a.session_date.localeCompare(b.session_date)));
    setSessionNote('');
    setShowSessionForm(false);
    setSelectedDate(sessionDate);
    setNotice(`+${minutes} MINUTES ADDED TO YOUR QUEST LOG.`);
    if (supabase && user) {
      const { error } = await supabase.from('study_sessions').insert({ ...newSession, user_id: user.id });
      if (error) setNotice('That study session could not be saved to your account. Your device copy is still available.');
    }
  };

  const deleteStudySession = async (session: StudySession) => {
    setSessions((current) => current.filter((item) => item.id !== session.id));
    if (supabase && user) {
      const { error } = await supabase.from('study_sessions').delete().eq('id', session.id).eq('user_id', user.id);
      if (error) setNotice('That study session could not be removed from your account.');
    }
  };

  const openAuth = () => {
    setAuthMessage('');
    setAuthScreen('choices');
    setPhoneStep('number');
    setPhoneCode('');
    setShowAuth(true);
  };

  const signInWithProvider = async (provider: 'google' | 'x') => {
    if (!supabase) {
      setAuthMessage('Online sign-in is unavailable right now. You can still continue as a guest.');
      return;
    }
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
    } catch (error) {
      setAuthMessage(friendlySignInError(error));
      setAuthBusy(false);
    }
  };

  const sendPhoneCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) {
      setAuthMessage('Phone sign-in is unavailable right now. You can still continue as a guest.');
      return;
    }
    const normalizedPhone = phoneNumber.trim().replace(/[\s()-]/g, '');
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setAuthMessage('Enter your number with the country code, for example +91 9876543210.');
      return;
    }
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const { error } = await supabase.auth.signInWithOtp({ phone: normalizedPhone });
      if (error) throw error;
      setPhoneNumber(normalizedPhone);
      setPhoneStep('code');
      setAuthMessage(`A sign-in code has been sent to ${normalizedPhone}.`);
    } catch (error) {
      setAuthMessage(friendlySignInError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const verifyPhoneCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token: phoneCode.trim(),
        type: 'sms',
      });
      if (error) throw error;
    } catch (error) {
      setAuthMessage(friendlySignInError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const continueAsGuest = () => {
    setShowAuth(false);
    setAuthScreen('choices');
    setAuthMessage('');
  };

  const saveProfile = async () => {
    const displayName = profileDraft.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!displayName) {
      setNotice('PLAYER NAME CANNOT BE EMPTY.');
      return;
    }
    const settingsSaved = await updateSettings({ display_name: displayName });
    if (supabase && user) {
      const { error } = await supabase.auth.updateUser({ data: { display_name: displayName } });
      if (error) setNotice('Your profile could not be updated right now. Please try again.');
      else if (settingsSaved) setNotice('PLAYER PROFILE UPDATED.');
    } else {
      setNotice('PLAYER PROFILE SAVED.');
    }
  };

  const changeTheme = async (theme: ThemeChoice) => {
    const settingsSaved = await updateSettings({ theme });
    if (theme !== 'dua-lipa' && view === 'music') setView('overview');
    if (theme !== 'prison-break' && view === 'escape') setView('overview');
    if (settingsSaved) setNotice(`${themeName(theme)} ACTIVATED.`);
    else setNotice(`${themeName(theme)} APPLIED.`);
  };

  const addMusicFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).filter((file) => file.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name));
    if (!files.length) {
      setMusicError('Choose MP3, M4A, WAV or another browser-supported audio file.');
      return;
    }
    const added = files.map((file) => ({ id: crypto.randomUUID(), name: file.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(file), size: file.size }));
    musicUrlsRef.current.push(...added.map((track) => track.url));
    setMusicTracks((current) => [...current, ...added]);
    setActiveTrackId((current) => current || added[0].id);
    setMusicError('');
    event.target.value = '';
  };

  const removeMusicTrack = (track: LocalMusicTrack) => {
    URL.revokeObjectURL(track.url);
    musicUrlsRef.current = musicUrlsRef.current.filter((url) => url !== track.url);
    setMusicTracks((current) => current.filter((item) => item.id !== track.id));
    if (activeTrackId === track.id) setActiveTrackId(musicTracks.find((item) => item.id !== track.id)?.id ?? '');
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) setNotice('Could not sign out right now. Please try again.');
    else { setUser(null); setNotice('YOU HAVE BEEN SIGNED OUT.'); }
  };

  useEffect(() => () => { musicUrlsRef.current.forEach((url) => URL.revokeObjectURL(url)); }, []);

  const activeTrack = musicTracks.find((track) => track.id === activeTrackId) ?? null;

  const stats = useMemo(() => {
    const allItems = ROADMAP.reduce((sum, stage) => sum + stage.items.length, 0);
    const completedItems = ROADMAP.reduce((sum, stage) => sum + (progress[stage.id]?.completed_items?.length ?? 0), 0);
    const completedStages = ROADMAP.filter((stage) => stageProgress(stage, progress).status === 'completed').length;
    const totalMinutes = sessions.reduce((sum, session) => sum + session.duration_minutes, 0);
    const todayMinutes = sessions.filter((session) => session.session_date === localISODate()).reduce((sum, session) => sum + session.duration_minutes, 0);
    const xp = completedItems * 25 + Math.floor(totalMinutes / 5) * 10;
    const remainingHours = ROADMAP.reduce((sum, stage) => {
      const fraction = Math.min(1, (progress[stage.id]?.completed_items?.length ?? 0) / stage.items.length);
      return sum + stage.hours * (1 - fraction);
    }, 0);
    const streak = calcStreak(sessions);
    const donePercent = allItems ? Math.round((completedItems / allItems) * 100) : 0;
    const finish = new Date();
    const daysRemaining = settings.weekly_target_hours > 0 ? Math.ceil((remainingHours / settings.weekly_target_hours) * 7) : 0;
    finish.setDate(finish.getDate() + daysRemaining);
    return { allItems, completedItems, completedStages, totalMinutes, todayMinutes, xp, remainingHours, streak, donePercent, daysRemaining, finishDate: localISODate(finish) };
  }, [progress, sessions, settings.weekly_target_hours]);

  const filteredStages = useMemo(() => ROADMAP.filter((stage) => {
    const groupMatch = groupFilter === 'ALL' || stage.group === groupFilter;
    const query = search.trim().toLowerCase();
    const searchMatch = !query || `${stage.title} ${stage.description} ${stage.items.join(' ')}`.toLowerCase().includes(query);
    return groupMatch && searchMatch;
  }), [groupFilter, search]);

  const nextStage = ROADMAP.find((stage) => stageProgress(stage, progress).status !== 'completed') ?? ROADMAP[ROADMAP.length - 1];
  const selectedDaySessions = sessions.filter((session) => session.session_date === selectedDate).sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));
  const selectedDayMinutes = selectedDaySessions.reduce((sum, session) => sum + session.duration_minutes, 0);

  // A rolling 12-week activity map built from the user's actual logged study sessions.
  const activityHeatmap = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const start = new Date(monday);
    start.setDate(monday.getDate() - 77);
    const minutesByDate = new Map<string, number>();
    sessions.forEach((session) => minutesByDate.set(session.session_date, (minutesByDate.get(session.session_date) ?? 0) + session.duration_minutes));
    const weeks = Array.from({ length: 12 }, (_, weekIndex) => Array.from({ length: 7 }, (_, dayIndex) => {
      const date = new Date(start);
      date.setDate(start.getDate() + weekIndex * 7 + dayIndex);
      const key = localISODate(date);
      const minutes = minutesByDate.get(key) ?? 0;
      const future = date > today;
      const level = future || minutes === 0 ? 0 : minutes < 30 ? 1 : minutes < 60 ? 2 : minutes < 120 ? 3 : 4;
      return { key, minutes, level, future, label: date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }) };
    }));
    const allDays = weeks.flat();
    const activeDays = allDays.filter((day) => day.minutes > 0).length;
    const totalMinutes = allDays.reduce((sum, day) => sum + day.minutes, 0);
    const bestDay = allDays.reduce((best, day) => day.minutes > best.minutes ? day : best, allDays[0]);
    return { weeks, activeDays, totalMinutes, bestDay };
  }, [sessions]);

  const openCalendarWithForm = () => {
    setView('calendar'); setShowSessionForm(true); setSessionDate(selectedDate || localISODate());
  };

  if (!ready) {
    return <main className="boot-screen"><div className="boot-logo">DQ</div><p>LOADING YOUR QUEST WORLD…</p><div className="boot-loader"><span /></div></main>;
  }

  return (
    <main className="quest-shell" data-theme={settings.theme}>
      <div className="noise-layer" />
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><Gamepad2 size={25} strokeWidth={2.8} /></div>
          <div><strong>DSA<span>QUEST</span></strong><small>PLAYER PROGRESSION SYSTEM</small></div>
        </div>

        <div className="player-card">
          <div className="player-avatar-mini"><PixelAvatar /></div>
          <div className="player-meta"><span className="eyebrow">PLAYER ONE</span><strong>{settings.display_name || user?.email?.split('@')[0] || 'PLAYER ONE'}</strong><span>LOGIC BUILDER · LVL {Math.max(1, Math.floor(stats.xp / 500) + 1)}</span></div>
          <span className="online-dot" />
        </div>

        <p className="nav-caption">GAME MENU</p>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={view === 'overview' ? 'nav-item active' : 'nav-item'} onClick={() => setView('overview')}><Activity size={18} /> <span>Player HQ</span><kbd>01</kbd></button>
          <button className={view === 'roadmap' ? 'nav-item active' : 'nav-item'} onClick={() => setView('roadmap')}><Layers3 size={18} /> <span>Quest roadmap</span><kbd>02</kbd></button>
          <button className={view === 'calendar' ? 'nav-item active' : 'nav-item'} onClick={() => setView('calendar')}><CalendarDays size={18} /> <span>Progress calendar</span><kbd>03</kbd></button>
          {settings.theme === 'dua-lipa' && <button className={view === 'music' ? 'nav-item active theme-nav-item' : 'nav-item theme-nav-item'} onClick={() => setView('music')}><Disc3 size={18} /> <span>Dua Radio</span><kbd>04</kbd></button>}
          {settings.theme === 'prison-break' && <button className={view === 'escape' ? 'nav-item active theme-nav-item' : 'nav-item theme-nav-item'} onClick={() => setView('escape')}><Fingerprint size={18} /> <span>Escape files</span><kbd>04</kbd></button>}
          <button className={view === 'settings' ? 'nav-item active' : 'nav-item'} onClick={() => setView('settings')}><Settings2 size={18} /> <span>Player settings</span><kbd>05</kbd></button>
        </nav>

        <div className="sidebar-quest">
          <div className="sidebar-quest-top"><span>SEASON 01</span><Star size={15} fill="currentColor" /></div>
          <strong>THE LOGIC<br />ADVENTURE</strong>
          <div className="mini-progress"><span style={{ width: `${stats.donePercent}%` }} /></div>
          <small>{stats.donePercent}% WORLD COMPLETED</small>
          <div className="quest-sticker">XP<br /><b>{stats.xp.toLocaleString('en-IN')}</b></div>
        </div>

        <div className="sidebar-bottom">
          <button className="account-button" onClick={() => user ? void signOut() : openAuth()}>{user ? <LogOut size={16} /> : <LogIn size={16} />}{user ? 'SIGN OUT' : 'SIGN IN'}</button>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>DSA QUEST</span><span className="crumb-slash">/</span><b>{view === 'overview' ? 'PLAYER HQ' : view === 'roadmap' ? 'QUEST ROADMAP' : view === 'calendar' ? 'PROGRESS CALENDAR' : view === 'settings' ? 'PLAYER SETTINGS' : view === 'music' ? 'DUA RADIO' : 'FOX RIVER DOSSIER'}</b></div>
          <div className="topbar-right">
            <div className="top-stat"><Flame size={17} fill="#FF8B3D" color="#FF8B3D" /><strong>{stats.streak}</strong><span>DAY STREAK</span></div>
            <div className="top-stat xp-top"><Zap size={17} fill="#FFCB45" color="#FFCB45" /><strong>{stats.xp.toLocaleString('en-IN')}</strong><span>QUEST XP</span></div>
            {user ? <button className="user-chip" onClick={() => void signOut()} title="Sign out"><span className="user-chip-dot" />{settings.display_name || user.email?.split('@')[0] || user.phone || 'PLAYER'}<LogOut size={14} /></button> : <button className="top-connect" onClick={openAuth}><LogIn size={15} /> SIGN IN</button>}
          </div>
        </header>

        {notice && <div className="notice-bar" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss notice"><X size={15} /></button></div>}

        {view === 'overview' && (
          <div className="page-content overview-view">
            <section className="welcome-row">
              <div><p className="eyebrow"><span className="eyebrow-square" /> YOUR TRAINING WORLD · SEASON 01</p><h1>LEVEL UP<br /><em>YOUR LOGIC.</em></h1><p className="welcome-copy">One problem at a time. Stack skills, clear stages, and build the brain of an engineer.</p>
                <div className="hero-actions"><button className="button-primary" onClick={() => { setView('roadmap'); setOpenStageId(nextStage.id); }}><PlayGlyph /> CONTINUE QUEST <ArrowRight size={17} /></button><button className="button-secondary" onClick={openCalendarWithForm}><Plus size={16} /> LOG STUDY TIME</button></div>
              </div>
              <div className="hero-art"><div className="hero-sunburst" /><div className="hero-art-tag tag-top">BUILD / DEBUG / REPEAT</div><PixelAvatar /><div className="hero-art-tag tag-bottom"><span>LVL {Math.max(1, Math.floor(stats.xp / 500) + 1)}</span> · LOGIC BUILDER</div><span className="hero-art-plus">✦</span></div>
            </section>

            <section className="stat-grid">
              <StatCard icon={<Trophy size={20} />} tone="yellow" label="STAGES CLEARED" value={`${stats.completedStages}/${ROADMAP.length}`} foot="QUEST MILESTONES" />
              <StatCard icon={<ListChecks size={20} />} tone="purple" label="TASKS COMPLETED" value={`${stats.completedItems}/${stats.allItems}`} foot={`${stats.donePercent}% TOTAL PROGRESS`} />
              <StatCard icon={<Timer size={20} />} tone="cyan" label="TIME INVESTED" value={`${(stats.totalMinutes / 60).toFixed(1)}h`} foot={`${(stats.todayMinutes / 60).toFixed(1)}H TODAY`} />
              <StatCard icon={<Flame size={20} />} tone="pink" label="CURRENT STREAK" value={`${stats.streak} DAYS`} foot="KEEP THE COMBO ALIVE" />
            </section>

            <section className="overview-grid">
              <div className="panel campaign-panel">
                <div className="panel-heading"><div><p className="eyebrow">WORLD MAP · 27 STAGES</p><h2>YOUR CAMPAIGN</h2></div><button className="text-link" onClick={() => setView('roadmap')}>FULL ROADMAP <ArrowRight size={14} /></button></div>
                <div className="campaign-map">
                  <div className="campaign-route" />
                  {ROADMAP.slice(0, 9).map((stage, index) => {
                    const status = stageProgress(stage, progress).status;
                    return <button key={stage.id} className={`map-node node-${index % 5} ${status}`} onClick={() => { setView('roadmap'); setOpenStageId(stage.id); }} title={stage.title}>
                      <span className="map-node-num">{stage.number}</span><span className="map-node-label">{stage.title.replace(' + ', ' / ').replace('FOUNDATIONS', '')}</span>{status === 'completed' ? <Check size={13} /> : <span className="node-dot" />}
                    </button>;
                  })}
                  <div className="map-finish"><Trophy size={21} /><b>ENDGAME</b><small>ADVANCED DSA</small></div>
                </div>
                <div className="campaign-footer"><span><i className="legend-dot done" /> CLEARED</span><span><i className="legend-dot active" /> IN PROGRESS</span><span><i className="legend-dot locked" /> NOT STARTED</span></div>
              </div>

              <div className="panel continue-panel">
                <div className="panel-heading"><div><p className="eyebrow">NEXT CHECKPOINT</p><h2>CONTINUE YOUR QUEST</h2></div><div className="checkpoint-badge"><Target size={18} /></div></div>
                <div className="checkpoint-number">{nextStage.number}</div>
                <div className="checkpoint-title">{nextStage.title}</div>
                <p>{nextStage.description}</p>
                <div className="checkpoint-meta"><span>{nextStage.items.length} TASKS</span><span>{nextStage.hours} EST. HOURS</span><span>{nextStage.level}</span></div>
                <div className="checkpoint-bar"><span style={{ width: `${stageProgress(nextStage, progress).percent}%` }} /></div>
                <button className="button-primary full-width" onClick={() => { setView('roadmap'); setOpenStageId(nextStage.id); }}>OPEN STAGE <ArrowRight size={16} /></button>
              </div>
            </section>

            <section className="panel activity-panel" aria-label="Twelve week study activity heatmap">
              <div className="activity-panel-heading">
                <div><p className="eyebrow">CONSISTENCY TRACKER · LAST 12 WEEKS</p><h2>YOUR STUDY FOOTPRINT</h2><p>Every square is a day. Brighter squares mean more time logged in your study calendar.</p></div>
                <button className="text-link" onClick={() => setView('calendar')}>OPEN ACTIVITY LOG <ArrowRight size={14} /></button>
              </div>
              <div className="activity-summary">
                <div><strong>{activityHeatmap.activeDays}</strong><span>ACTIVE DAYS</span></div>
                <div><strong>{(activityHeatmap.totalMinutes / 60).toFixed(1)}H</strong><span>HOURS LOGGED</span></div>
                <div><strong>{activityHeatmap.bestDay?.minutes ? `${Math.round(activityHeatmap.bestDay.minutes / 60 * 10) / 10}H` : '—'}</strong><span>BEST DAY</span></div>
              </div>
              <div className="heatmap-scroll">
                <div className="heatmap-day-labels"><span>MON</span><span>WED</span><span>FRI</span><span>SUN</span></div>
                <div className="heatmap-weeks">{activityHeatmap.weeks.map((week, weekIndex) => <div className="heatmap-week" key={`week-${weekIndex}`}>{week.map((day) => <span key={day.key} className={`heatmap-cell heat-${day.level} ${day.future ? 'future' : ''}`} title={`${day.label}: ${day.minutes ? `${day.minutes} minutes logged` : day.future ? 'Upcoming day' : 'No study time logged'}`} aria-label={`${day.label}: ${day.minutes} minutes logged`} />)}</div>)}</div>
              </div>
              <div className="heatmap-legend"><span>LESS</span>{[0,1,2,3,4].map((level) => <i key={level} className={`heatmap-cell heat-${level}`} />)}<span>MORE</span><small>BASED ON STUDY MINUTES</small></div>
            </section>

            <section className="estimate-row" aria-label="Estimated roadmap completion">
              <div className="panel estimate-panel">
                <div className="panel-heading"><div><p className="eyebrow">YOUR RUNWAY</p><h2>EXPECTED CLEAR DATE</h2></div><div className="calendar-sticker"><CalendarDays size={22} /></div></div>
                <div className="estimate-date">{stats.remainingHours <= 0 ? 'CLEARED!' : formatDate(stats.finishDate, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                <p>{stats.remainingHours <= 0 ? 'You completed every tracked checklist item.' : `About ${Math.ceil(stats.daysRemaining / 7)} weeks at your selected ${settings.weekly_target_hours}h per week pace.`}</p>
                <div className="estimate-foot"><span>{Math.ceil(stats.remainingHours)}H LEFT TO STUDY</span><button onClick={() => setView('calendar')}>ADJUST SCHEDULE <Settings2 size={14} /></button></div>
              </div>
            </section>
          </div>
        )}

        {view === 'roadmap' && (
          <div className="page-content roadmap-view">
            <div className="page-title-row"><div><p className="eyebrow"><span className="eyebrow-square" /> YOUR SKILL TREE · 27 CHECKPOINTS</p><h1>THE QUEST<br /><em>ROADMAP.</em></h1><p className="page-subtitle">Every stage has bite-sized objectives. Mark what you’ve done, not what you’ve watched.</p></div><div className="roadmap-total-card"><div className="total-card-icon"><GraduationCap size={23} /></div><span>ESTIMATED FULL RUN</span><b>{TOTAL_ESTIMATED_HOURS}H</b><small>LEARNING + PRACTICE</small></div></div>
            <div className="roadmap-progress-strip"><div><b>{stats.completedStages}</b><span> / {ROADMAP.length} STAGES CLEARED</span></div><div className="roadmap-progress-track"><span style={{ width: `${stats.donePercent}%` }} /></div><strong>{stats.donePercent}%</strong></div>
            <div className="roadmap-tools"><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="SEARCH A TOPIC OR CONCEPT..." aria-label="Search roadmap" />{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}</div><div className="group-filters">{GROUP_FILTERS.map((group) => <button key={group} className={groupFilter === group ? 'filter-chip active' : 'filter-chip'} onClick={() => setGroupFilter(group)}>{group === 'ALL' ? 'ALL STAGES' : group}</button>)}</div></div>
            <div className="stage-list">
              {filteredStages.map((stage) => {
                const info = stageProgress(stage, progress);
                const record = progress[stage.id];
                const isOpen = openStageId === stage.id;
                return <article key={stage.id} className={`stage-card ${info.status} ${isOpen ? 'expanded' : ''}`}>
                  <button className="stage-card-head" onClick={() => setOpenStageId(isOpen ? '' : stage.id)} aria-expanded={isOpen}>
                    <div className={`stage-index ${info.status}`}>{info.status === 'completed' ? <Check size={21} /> : stage.number}</div>
                    <div className="stage-main-info"><div className="stage-kickers"><span>{stage.group}</span><span className={`level-tag level-${stage.level.toLowerCase()}`}>{stage.level}</span></div><h3>{stage.title}</h3><p>{stage.description}</p></div>
                    <div className="stage-side-info"><StatusPill status={info.status} /><div className="stage-mini-progress"><span style={{ width: `${info.percent}%` }} /></div><small>{info.completed}/{stage.items.length} OBJECTIVES · {stage.hours}H</small></div>
                    <ChevronDown className={`stage-chevron ${isOpen ? 'open' : ''}`} size={19} />
                  </button>
                  {isOpen && <div className="stage-expanded">
                    <div className="stage-controls"><span className="eyebrow">SET STAGE STATUS</span><div className="status-controls"><button className={info.status === 'not_started' ? 'status-button selected neutral' : 'status-button neutral'} onClick={() => setStageStatus(stage, 'not_started')}><Circle size={13} /> NOT STARTED</button><button className={info.status === 'in_progress' ? 'status-button selected progress' : 'status-button progress'} onClick={() => setStageStatus(stage, 'in_progress')}><Activity size={13} /> IN PROGRESS</button><button className={info.status === 'completed' ? 'status-button selected complete' : 'status-button complete'} onClick={() => setStageStatus(stage, 'completed')}><CheckCircle2 size={13} /> MARK CLEARED</button></div></div>
                    <div className="objective-heading"><div><p className="eyebrow">OBJECTIVES</p><h4>CHECK OFF WHAT YOU CAN DO</h4></div><span>{info.completed} / {stage.items.length} DONE</span></div>
                    <div className="objective-grid">{stage.items.map((item, index) => {
                      const id = stageItemId(stage.id, index);
                      const checked = (record?.completed_items ?? []).includes(id);
                      return <button key={id} className={`objective-item ${checked ? 'checked' : ''}`} onClick={() => toggleChecklistItem(stage, index)} aria-pressed={checked}><span className="objective-check">{checked ? <Check size={13} strokeWidth={3} /> : <span />}</span><span>{item}</span></button>;
                    })}</div>
                    <div className="stage-bottom-row"><span><Timer size={14} /> ESTIMATED STUDY TIME: <b>{stage.hours} HOURS</b></span><button className="log-from-stage" onClick={() => { setSessionTopic(stage.id); setSessionDate(localISODate()); setView('calendar'); setShowSessionForm(true); }}>LOG TIME FOR THIS STAGE <ArrowRight size={14} /></button></div>
                  </div>}
                </article>;
              })}
              {filteredStages.length === 0 && <div className="empty-state"><Search size={27} /><b>NO STAGES FOUND</b><span>Try another keyword or clear the filter.</span></div>}
            </div>
            <div className="roadmap-note"><ShieldCheck size={18} /><p><b>MASTERY RULE:</b> A stage is cleared only when every objective is checked. Watching a tutorial is practice prep — being able to explain and implement the concept is the actual checkpoint.</p></div>
          </div>
        )}

        {view === 'calendar' && calendarMonth && (
          <div className="page-content calendar-view">
            <div className="page-title-row calendar-title-row"><div><p className="eyebrow"><span className="eyebrow-square" /> YOUR TRAINING LOG · DAILY XP</p><h1>SHOW UP.<br /><em>STACK DAYS.</em></h1><p className="page-subtitle">Log actual study time and see your consistency grow. Small sessions count.</p></div><div className="calendar-summary-card"><div className="calendar-summary-icon"><Flame size={23} /></div><span>BEST COMBO</span><b>{stats.streak} DAYS</b><small>KEEP YOUR STREAK ALIVE</small></div></div>
            <div className="calendar-layout">
              <div className="panel calendar-panel">
                <div className="calendar-panel-head"><div><p className="eyebrow">MONTHLY OVERVIEW</p><h2>{calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }).toUpperCase()}</h2></div><div className="month-controls"><button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} aria-label="Previous month"><ChevronLeft size={18} /></button><button onClick={() => { setCalendarMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); setSelectedDate(localISODate()); }} className="today-button">TODAY</button><button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} aria-label="Next month"><ChevronRight size={18} /></button></div></div>
                <div className="calendar-grid weekday-row">{['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => <span key={day}>{day}</span>)}</div>
                <div className="calendar-grid date-grid">{Array.from({ length: calendarMonth.getDay() }, (_, index) => <div key={`blank-${index}`} className="calendar-blank" />)}{Array.from({ length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate() }, (_, index) => {
                  const day = index + 1;
                  const date = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const minutes = sessions.filter((session) => session.session_date === date).reduce((sum, session) => sum + session.duration_minutes, 0);
                  const isToday = date === localISODate();
                  const isSelected = date === selectedDate;
                  return <button key={date} className={`calendar-day ${minutes > 0 ? 'has-session' : ''} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`} onClick={() => { setSelectedDate(date); setSessionDate(date); }}><span className="calendar-day-number">{day}</span>{minutes > 0 && <><span className="day-xp-bars"><i /><i /><i /></span><small>{minutes >= 60 ? `${(minutes / 60).toFixed(1)}H` : `${minutes}M`}</small></>}</button>;
                })}</div>
                <div className="calendar-legend"><span><i className="legend-heat heat-1" /> 1–29 MIN</span><span><i className="legend-heat heat-2" /> 30–59 MIN</span><span><i className="legend-heat heat-3" /> 60+ MIN</span><span className="calendar-legend-note">SELECT A DAY TO VIEW ITS RUNS</span></div>
              </div>

              <div className="calendar-side-column">
                <div className="panel day-detail-panel">
                  <div className="panel-heading"><div><p className="eyebrow">SELECTED DAY</p><h2>{formatDate(selectedDate, { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase()}</h2></div><div className="day-total-sticker"><b>{selectedDayMinutes}</b><small>MIN</small></div></div>
                  {selectedDaySessions.length === 0 ? <div className="empty-day"><div className="empty-day-graphic"><CalendarDays size={29} /></div><b>NO STUDY RUNS</b><span>Every day is a fresh checkpoint.</span></div> : <div className="day-session-list">{selectedDaySessions.map((session) => <div className="day-session-row" key={session.id}><div className="session-color-bar" /><div className="day-session-info"><b>{ROADMAP.find((stage) => stage.id === session.topic_id)?.title ?? 'GENERAL PRACTICE'}</b><span>{session.note || 'Quest session'}</span></div><strong>{session.duration_minutes}m</strong><button onClick={() => void deleteStudySession(session)} aria-label="Delete study session"><X size={14} /></button></div>)}</div>}
                  <button className="button-primary full-width" onClick={() => { setSessionDate(selectedDate || localISODate()); setShowSessionForm((value) => !value); }}><Plus size={16} /> LOG A STUDY SESSION</button>
                </div>

                {showSessionForm && <div className="panel session-form-panel">
                  <div className="panel-heading"><div><p className="eyebrow">NEW ACTIVITY</p><h2>ADD STUDY RUN</h2></div><button className="icon-button" onClick={() => setShowSessionForm(false)} aria-label="Close form"><X size={16} /></button></div>
                  <form onSubmit={addStudySession} className="session-form">
                    <label>DATE<input type="date" value={sessionDate} onChange={(event) => setSessionDate(event.target.value)} required /></label>
                    <label>ROADMAP STAGE<select value={sessionTopic} onChange={(event) => setSessionTopic(event.target.value)}><option value="">General practice</option>{ROADMAP.map((stage) => <option value={stage.id} key={stage.id}>{stage.number} · {stage.title}</option>)}</select></label>
                    <label>DURATION (MINUTES)<input type="number" min="1" max="1440" step="5" value={sessionMinutes} onChange={(event) => setSessionMinutes(event.target.value)} required /></label>
                    <label>SESSION NOTE <span className="optional-label">OPTIONAL</span><input value={sessionNote} onChange={(event) => setSessionNote(event.target.value)} placeholder="e.g. solved 2 two-pointer problems" maxLength={140} /></label>
                    <button className="button-lime full-width" type="submit"><Check size={16} /> SAVE SESSION</button>
                  </form>
                </div>}

                <div className="panel target-panel">
                  <div className="panel-heading"><div><p className="eyebrow">PACE SETTINGS</p><h2>SET YOUR TARGET</h2></div><Settings2 size={19} /></div>
                  <label className="setting-label">WEEKLY STUDY HOURS<select value={settings.weekly_target_hours} onChange={(event) => void updateSettings({ weekly_target_hours: Number(event.target.value) })}>{[2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20].map((hours) => <option value={hours} key={hours}>{hours} HOURS / WEEK</option>)}</select></label>
                  <label className="setting-label">ROADMAP START DATE<input type="date" value={settings.start_date} onChange={(event) => void updateSettings({ start_date: event.target.value })} /></label>
                  <div className="target-forecast"><span>ESTIMATED FINISH</span><b>{stats.remainingHours <= 0 ? 'CLEARED' : formatDate(stats.finishDate, { day: 'numeric', month: 'short', year: 'numeric' })}</b><small>{Math.ceil(stats.remainingHours)} HOURS REMAINING · {Math.ceil(stats.daysRemaining / 7)} WEEKS AT THIS PACE</small></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'settings' && (
          <div className="page-content settings-view">
            <div className="page-title-row settings-title-row"><div><p className="eyebrow"><span className="eyebrow-square" /> CONTROL ROOM · PLAYER PROFILE</p><h1>MAKE IT<br /><em>YOUR WORLD.</em></h1><p className="page-subtitle">Set your player identity and choose a visual world.</p></div><div className="settings-title-stamp"><Palette size={25} /><span>PERSONAL<br />SETTINGS</span></div></div>
            <div className="settings-layout">
              <section className="panel settings-panel profile-settings-panel">
                <div className="panel-heading"><div><p className="eyebrow">PLAYER IDENTITY</p><h2>YOUR PROFILE</h2></div><div className="settings-icon-badge"><UserRound size={21} /></div></div>
                <label className="setting-label">DISPLAY NAME<input value={profileDraft} onChange={(event) => setProfileDraft(event.target.value)} maxLength={24} placeholder="Enter your player name" /></label>
                <div className="profile-meta-row"><span>ACCOUNT</span><b>{user?.email ?? user?.phone ?? 'GUEST PLAYER'}</b></div>
                <div className="profile-meta-row"><span>PLAYER LEVEL</span><b>LVL {Math.max(1, Math.floor(stats.xp / 500) + 1)} · {stats.xp.toLocaleString('en-IN')} XP</b></div>
                <button className="button-primary" onClick={() => void saveProfile()}><Check size={16} /> SAVE PLAYER PROFILE</button>
              </section>

              <section className="panel theme-settings-panel">
                <div className="panel-heading"><div><p className="eyebrow">WORLD CUSTOMIZATION</p><h2>CHOOSE YOUR THEME</h2></div><div className="settings-icon-badge"><Sparkles size={21} /></div></div>
                <p className="settings-intro">Themes change the entire interface palette, typography, textures and the extra sidebar destination.</p>
                <div className="theme-choice-grid">
                  <button className={`theme-choice theme-choice-light ${settings.theme === 'light' ? 'selected' : ''}`} onClick={() => void changeTheme('light')}><span className="theme-swatch"><i /><i /><i /></span><b>CLASSIC / LIGHT</b><small>Bright Roblox-inspired quest board</small><em>{settings.theme === 'light' ? 'ACTIVE THEME' : 'SELECT WORLD'}</em></button>
                  <button className={`theme-choice theme-choice-dark ${settings.theme === 'dark' ? 'selected' : ''}`} onClick={() => void changeTheme('dark')}><span className="theme-swatch"><i /><i /><i /></span><b>NIGHT MODE</b><small>Deep charcoal, electric violet and mint</small><em>{settings.theme === 'dark' ? 'ACTIVE THEME' : 'SELECT WORLD'}</em></button>
                  <button className={`theme-choice theme-choice-dua ${settings.theme === 'dua-lipa' ? 'selected' : ''}`} onClick={() => void changeTheme('dua-lipa')}><span className="theme-swatch"><i /><i /><i /></span><b>DUA LIPA · RADICAL OPTIMISM</b><small>Disco haze, hot pink, violet and editorial type</small><em>{settings.theme === 'dua-lipa' ? 'ACTIVE THEME' : 'ENTER THE AFTER HOURS'}</em></button>
                  <button className={`theme-choice theme-choice-prison ${settings.theme === 'prison-break' ? 'selected' : ''}`} onClick={() => void changeTheme('prison-break')}><span className="theme-swatch"><i /><i /><i /></span><b>PRISON BREAK · FOX RIVER</b><small>Blueprint grids, steel, evidence red and case files</small><em>{settings.theme === 'prison-break' ? 'ACTIVE THEME' : 'INITIATE THE PLAN'}</em></button>
                </div>
                <div className="theme-coming-soon"><span>IN THE PIPELINE</span><b>PEAKY BLINDERS</b><i>STRANGER THINGS</i><small>Two more worlds are reserved for the next update.</small></div>
              </section>


            </div>
          </div>
        )}

        {view === 'music' && settings.theme === 'dua-lipa' && (
          <div className="page-content music-view">
            <div className="music-hero"><div className="music-orbit music-orbit-one" /><div className="music-orbit music-orbit-two" /><div className="music-hero-copy"><p className="eyebrow">AFTER HOURS · DUA RADIO</p><h1>TURN IT<br /><em>UP LOUD.</em></h1><p>Your own little music corner. Add the MP3s you already have and build a private session soundtrack while you clear the roadmap.</p><button className="music-upload-button" onClick={() => document.getElementById('music-upload-input')?.click()}><Upload size={17} /> ADD YOUR TRACKS</button></div><div className="music-disc"><div className="disc-label">DQ<br /><small>RADIO</small></div></div><div className="music-hero-note">RADICAL<br />OPTIMISM<br /><span>STUDY CLUB / 001</span></div></div>
            <div className="music-content-grid"><section className="panel music-library-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR LOCAL LIBRARY</p><h2>THE ROTATION</h2></div><span className="track-count">{musicTracks.length.toString().padStart(2, '0')} TRACKS</span></div><input id="music-upload-input" type="file" accept="audio/*,.mp3,.m4a,.wav" multiple hidden onChange={addMusicFiles} /><p className="settings-intro">Add your own MP3 / M4A / WAV files. Audio stays on this device and is not uploaded to Supabase.</p>{musicError && <p className="music-error">{musicError}</p>}{musicTracks.length === 0 ? <div className="music-empty"><Disc3 size={34} /><b>YOUR FLOOR IS EMPTY.</b><span>Drop in your tracks to start the radio.</span><button className="button-primary" onClick={() => document.getElementById('music-upload-input')?.click()}><Plus size={15} /> IMPORT MUSIC</button></div> : <div className="music-track-list">{musicTracks.map((track, index) => <div className={`music-track-row ${track.id === activeTrackId ? 'active' : ''}`} key={track.id}><button className="track-play" onClick={() => { setActiveTrackId(track.id); window.setTimeout(() => void audioRef.current?.play().catch(() => undefined), 80); }} aria-label={`Play ${track.name}`}><span>{String(index + 1).padStart(2, '0')}</span><Music2 size={16} /></button><div className="track-info"><b>{track.name}</b><small>{(track.size / (1024 * 1024)).toFixed(1)} MB · LOCAL AUDIO</small></div><button className="track-remove" onClick={() => removeMusicTrack(track)} aria-label={`Remove ${track.name}`}><X size={15} /></button></div>)}</div>}</section><section className="panel music-player-panel"><p className="eyebrow">NOW IN YOUR HEADPHONES</p><div className="player-art-disc"><Disc3 size={66} /></div><h2>{activeTrack?.name ?? 'PICK YOUR SOUNDTRACK'}</h2><p>{activeTrack ? 'LOCAL TRACK · DSA QUEST RADIO' : 'Your track title will appear here.'}</p>{activeTrack ? <audio ref={audioRef} key={activeTrack.id} className="native-audio" controls src={activeTrack.url} /> : <div className="music-player-placeholder"><Volume2 size={18} /> WAITING FOR A TRACK</div>}<span className="music-player-foot">KEEP THE BEAT. CLEAR THE STAGE.</span></section></div>
          </div>
        )}

        {view === 'escape' && settings.theme === 'prison-break' && (
          <div className="page-content escape-view">
            <div className="escape-hero"><div className="escape-topline"><span>FOX RIVER PENITENTIARY</span><span>CASE FILE 01 / CLASSIFIED</span></div><div className="escape-hero-copy"><p className="eyebrow">OPERATION D.S.A. · THE LONG GAME</p><h1>THE PLAN<br /><em>IS THE WAY OUT.</em></h1><p>Every algorithm is another piece of the blueprint. Every solved problem gets you one step closer to freedom.</p><div className="escape-stamp">APPROVED<br /><b>BY THE ARCHITECT</b></div></div><div className="escape-blueprint-mark"><Fingerprint size={150} strokeWidth={0.7} /><span>MICHAEL SCOFIELD<br />FILE / 001</span></div></div>
            <div className="escape-status-strip"><div><span>OPERATION STATUS</span><b>IN PROGRESS</b></div><div><span>CHECKPOINTS CLEARED</span><b>{stats.completedStages} / {ROADMAP.length}</b></div><div><span>REMAINING HOURS</span><b>{Math.ceil(stats.remainingHours)}H</b></div><div><span>THE EXIT</span><b>{stats.donePercent}% MAPPED</b></div></div>
            <div className="escape-section-heading"><div><p className="eyebrow">THE CREW · FOX RIVER FILES</p><h2>PEOPLE IN THE PLAN.</h2></div><span>PERSONNEL DOSSIERS / 05</span></div>
            <div className="crew-grid">
              <article className="crew-card michael"><div className="crew-card-top"><span>FILE 01 · ARCHITECT</span><Fingerprint size={25} /></div><div className="crew-monogram">MS</div><h3>MICHAEL<br />SCOFIELD</h3><p>The blueprint mind. Quietly maps every route before the first move.</p><b>ROLE: THE ARCHITECT</b></article>
              <article className="crew-card sucre"><div className="crew-card-top"><span>FILE 02 · ALLY</span><LockKeyhole size={23} /></div><div className="crew-monogram">FS</div><h3>FERNANDO<br />SUCRE</h3><p>Loyal under pressure. The person who stays when the plan gets difficult.</p><b>ROLE: THE RIGHT HAND</b></article>
              <article className="crew-card lincoln"><div className="crew-card-top"><span>FILE 03 · THE REASON</span><ShieldCheck size={23} /></div><div className="crew-monogram">LB</div><h3>LINCOLN<br />BURROWS</h3><p>The reason the mission exists. Never lose sight of what you are working toward.</p><b>ROLE: THE MISSION</b></article>
              <article className="crew-card sara"><div className="crew-card-top"><span>FILE 04 · INSIDE CONTACT</span><UserRound size={23} /></div><div className="crew-monogram">ST</div><h3>SARA<br />TANCREDI</h3><p>Empathy in a brutal system. The human connection that keeps hope alive.</p><b>ROLE: THE ALLIANCE</b></article>
              <article className="crew-card mahone"><div className="crew-card-top"><span>FILE 05 · PURSUIT</span><Search size={23} /></div><div className="crew-monogram">AM</div><h3>ALEXANDER<br />MAHONE</h3><p>The sharpest mind on the other side. Think ahead, close every gap.</p><b>ROLE: THE COUNTER-PLAN</b></article>
            </div>
            <div className="escape-briefing"><div><p className="eyebrow">ARCHITECT'S BRIEFING</p><h2>NO SHORTCUTS.<br />NO UNMAPPED TUNNELS.</h2><p>Use the roadmap like a route map. Clear each objective honestly. The exit is earned one checkpoint at a time.</p></div><div className="escape-checklist"><span><Check size={15} /> MASTER THE FUNDAMENTALS</span><span><Check size={15} /> MAP THE DATA STRUCTURES</span><span><Check size={15} /> OUTTHINK THE EDGE CASES</span><span><Check size={15} /> BUILD THE FINAL ROUTE</span><button className="button-primary" onClick={() => setView('roadmap')}>OPEN THE BLUEPRINT <ArrowRight size={15} /></button></div></div>
          </div>
        )}

        <footer className="app-footer"><span>DSA QUEST <b>·</b> BUILT FOR CONSISTENCY, NOT SPEED</span><span>LOCAL TIME · {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span></footer>
      </section>

      {showAuth && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAuth(false); }}>
        <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
          <button className="modal-close" onClick={() => setShowAuth(false)} aria-label="Close"><X size={18} /></button>
          <div className="auth-illustration">
            <div className="auth-badge"><ShieldCheck size={27} /></div>
            <span>YOUR QUEST.<br />YOUR PROGRESS.</span>
            <div className="auth-spark">✦</div>
          </div>
          {authScreen === 'choices' ? <>
            <p className="eyebrow">PLAYER ACCESS</p>
            <h2 id="auth-title">CHOOSE YOUR WAY IN.</h2>
            <p className="auth-copy">Sign in to carry your progress between devices, or jump straight in as a guest.</p>
            <div className="auth-provider-list">
              <button className="auth-provider auth-google" disabled={!supabase || authBusy} onClick={() => void signInWithProvider('google')}>
                <span className="provider-mark google-mark">G</span><b>Continue with Google</b><ArrowRight size={16} />
              </button>
              <button className="auth-provider auth-x" disabled={!supabase || authBusy} onClick={() => void signInWithProvider('x')}>
                <span className="provider-mark x-mark">𝕏</span><b>Continue with X</b><ArrowRight size={16} />
              </button>
              <button className="auth-provider auth-phone" disabled={!supabase || authBusy} onClick={() => { setAuthScreen('phone'); setPhoneStep('number'); setAuthMessage(''); }}>
                <span className="provider-mark"><Smartphone size={17} /></span><b>Continue with phone</b><ArrowRight size={16} />
              </button>
            </div>
            {authMessage && <p className="auth-message" role="status">{authMessage}</p>}
            {!supabase && <p className="auth-footnote">Online sign-in is temporarily unavailable. Guest mode is ready.</p>}
            <div className="auth-divider"><span>OR</span></div>
            <button className="guest-button" onClick={continueAsGuest}>CONTINUE AS GUEST <ArrowRight size={15} /></button>
            <p className="auth-footnote">Guest progress stays in this browser. Sign in to use the same player profile on your other devices.</p>
          </> : <>
            <p className="eyebrow">PHONE VERIFICATION</p>
            <h2 id="auth-title">{phoneStep === 'number' ? 'YOUR NUMBER, PLEASE.' : 'ENTER THE CODE.'}</h2>
            <p className="auth-copy">{phoneStep === 'number' ? 'We’ll text you a one-time sign-in code.' : `Enter the code sent to ${phoneNumber}.`}</p>
            {phoneStep === 'number' ? <form className="auth-form" onSubmit={sendPhoneCode}>
              <label>PHONE NUMBER<input type="tel" inputMode="tel" autoComplete="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="+91 98765 43210" required /></label>
              <button type="submit" className="button-primary full-width" disabled={authBusy}>{authBusy ? 'SENDING CODE…' : 'SEND SIGN-IN CODE'} <ArrowRight size={16} /></button>
            </form> : <form className="auth-form" onSubmit={verifyPhoneCode}>
              <label>ONE-TIME CODE<input type="text" inputMode="numeric" autoComplete="one-time-code" value={phoneCode} onChange={(event) => setPhoneCode(event.target.value.replace(/\D/g, '').slice(0, 8))} placeholder="Enter verification code" minLength={4} required /></label>
              <button type="submit" className="button-primary full-width" disabled={authBusy || phoneCode.trim().length < 4}>{authBusy ? 'VERIFYING…' : 'VERIFY AND CONTINUE'} <ArrowRight size={16} /></button>
            </form>}
            {authMessage && <p className="auth-message" role="status">{authMessage}</p>}
            <button className="auth-back" onClick={() => { setAuthScreen('choices'); setPhoneStep('number'); setAuthMessage(''); }}>← BACK TO SIGN-IN OPTIONS</button>
          </>}
        </section>
      </div>}
    </main>
  );
}

function PlayGlyph() {
  return <span className="play-glyph">▶</span>;
}

function StatCard({ icon, tone, label, value, foot }: { icon: ReactNode; tone: string; label: string; value: string; foot: string }) {
  return <div className={`stat-card stat-${tone}`}><div className="stat-card-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><strong>{value}</strong><small>{foot}</small><div className="stat-card-corner" /></div>;
}

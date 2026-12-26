import { getSupabaseClient } from './supabase';
import type { TrackingEventName } from '../types';

const SESSION_STORAGE_KEY = 'velora_session_id';
let memorySessionId: string | null = null;

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `vs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getSessionId(): string {
  if (memorySessionId) {
    return memorySessionId;
  }
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.length <= 128) {
      memorySessionId = existing;
      return existing;
    }
    const created = generateSessionId();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    memorySessionId = created;
    return created;
  } catch {
    memorySessionId = generateSessionId();
    return memorySessionId;
  }
}

/**
 * Fire-and-forget tracking insert into Supabase table `site_events`.
 * Never blocks UI interaction or throws errors when Supabase is unconfigured.
 */
export function trackEvent(
  eventName: TrackingEventName,
  options?: {
    packageId?: string | null;
    metadata?: Record<string, string | number | boolean | null>;
  },
): void {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return;
  }

  const payload = {
    event_name: eventName,
    session_id: getSessionId(),
    package_id: options?.packageId ?? null,
    page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
    metadata: options?.metadata ?? null,
  };

  void Promise.resolve(supabase.from('site_events').insert(payload))
    .then(() => undefined)
    .catch(() => undefined);
}

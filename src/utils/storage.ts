import type { CalendarConfig, CalendarEvent } from '../types';

const STORAGE_KEY = 'sprint-calendar-data-v1';

interface PersistedCalendarData {
  version: 1;
  updatedAt: string;
  config: CalendarConfig;
  events: CalendarEvent[];
}

export interface CalendarSnapshot {
  config: CalendarConfig;
  events: CalendarEvent[];
}

function isValidConfig(config: unknown): config is CalendarConfig {
  if (!config || typeof config !== 'object') return false;
  const candidate = config as CalendarConfig;
  return (
    typeof candidate.title === 'string' &&
    typeof candidate.startMonth === 'string' &&
    typeof candidate.endMonth === 'string'
  );
}

function isValidEvent(event: unknown): event is CalendarEvent {
  if (!event || typeof event !== 'object') return false;
  const candidate = event as CalendarEvent;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.type === 'string' &&
    typeof candidate.startDate === 'string'
  );
}

export function loadCalendarData(): CalendarSnapshot | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedCalendarData>;
    if (!isValidConfig(parsed.config)) return null;
    if (!Array.isArray(parsed.events) || !parsed.events.every(isValidEvent)) return null;

    return {
      config: parsed.config,
      events: parsed.events,
    };
  } catch {
    return null;
  }
}

export function saveCalendarData(config: CalendarConfig, events: CalendarEvent[]) {
  const payload: PersistedCalendarData = {
    version: 1,
    updatedAt: new Date().toISOString(),
    config,
    events,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function createSnapshotBlob(config: CalendarConfig, events: CalendarEvent[]): Blob {
  const payload: PersistedCalendarData = {
    version: 1,
    updatedAt: new Date().toISOString(),
    config,
    events,
  };
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
}

export function parseSnapshotFileContent(content: string): CalendarSnapshot {
  const parsed = JSON.parse(content) as Partial<PersistedCalendarData>;

  if (!isValidConfig(parsed.config)) {
    throw new Error('캘린더 설정 형식이 올바르지 않습니다.');
  }
  if (!Array.isArray(parsed.events) || !parsed.events.every(isValidEvent)) {
    throw new Error('이벤트 데이터 형식이 올바르지 않습니다.');
  }

  return {
    config: parsed.config,
    events: parsed.events,
  };
}

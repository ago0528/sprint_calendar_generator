// 일정의 타입 정의
export type EventType = 'sprint' | 'qa' | 'demo' | 'release' | 'holiday';

export interface CalendarEvent {
  id: string;
  title: string;           // 예: "1차 스프린트", "v14.3.0"
  type: EventType;         // 타입에 따라 색상/모양 결정
  startDate: string;       // "YYYY-MM-DD"
  endDate?: string;        // 기간형일 경우 필수, 단일 시점일 경우 옵션
  color?: string;          // 커스텀 색상 (Hex)
}

export interface CalendarConfig {
  startMonth: string;      // "YYYY-MM" (시작 월)
  endMonth: string;        // "YYYY-MM" (종료 월)
  title: string;           // 캘린더 상단 제목 (예: "Q1 주요 일정")
}

// Default colors for each event type
export const DEFAULT_EVENT_COLORS: Record<EventType, string> = {
  sprint: '#10b981',
  qa: '#3b82f6',
  demo: '#8b5cf6',
  release: '#ef4444',
  holiday: '#6b7280',
};

// Event type display names
export const EVENT_TYPE_CONFIG: Record<EventType, { label: string; bgClass: string; markerClass: string; solidClass: string }> = {
  sprint: { label: '스프린트', bgClass: 'event-sprint', markerClass: 'marker-sprint', solidClass: 'event-sprint-solid' },
  qa: { label: 'QA/테스트', bgClass: 'event-qa', markerClass: 'marker-qa', solidClass: 'event-qa-solid' },
  demo: { label: '데모', bgClass: 'event-demo', markerClass: 'marker-demo', solidClass: 'event-demo-solid' },
  release: { label: '배포', bgClass: 'event-release', markerClass: 'marker-release', solidClass: 'event-release-solid' },
  holiday: { label: '휴일', bgClass: 'event-holiday', markerClass: 'marker-holiday', solidClass: 'event-holiday-solid' },
};

// Preset colors for color picker
export const COLOR_PRESETS = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ef4444', // red
  '#f59e0b', // amber
  '#ec4899', // pink
  '#14b8a6', // teal
  '#6366f1', // indigo
  '#84cc16', // lime
  '#06b6d4', // cyan
];

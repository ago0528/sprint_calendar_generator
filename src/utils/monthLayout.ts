import { differenceInCalendarDays, format, isAfter, isBefore, isEqual, parseISO } from 'date-fns';
import type { CalendarEvent } from '../types';

export const CALENDAR_LAYOUT = {
  MIN_CELL_HEIGHT: 56,
  RANGE_TOP_WITHOUT_POINT: 28,
  RANGE_TOP_WITH_POINT: 44,
  RANGE_BAR_HEIGHT: 22,
  RANGE_LANE_GAP: 2,
  CELL_BOTTOM_PADDING: 6,
} as const;

export interface RangePlacement {
  event: CalendarEvent;
  laneIndex: number;
  isStart: boolean;
  isEnd: boolean;
  isSingle: boolean;
  isSegmentStart: boolean;
  segmentSpanDays: number;
}

export interface DayLayout {
  pointEvents: CalendarEvent[];
  rangePlacements: RangePlacement[];
}

export interface MonthLayout {
  dayLayouts: Record<string, DayLayout>;
  weekHeights: number[];
}

interface WeekLanePlacement {
  laneIndex: number;
  segmentStart: Date;
  segmentEnd: Date;
}

interface NormalizedEvent {
  event: CalendarEvent;
  start: Date;
  end: Date;
  isRange: boolean;
  isPoint: boolean;
}

function dateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

function intersects(start: Date, end: Date, rangeStart: Date, rangeEnd: Date): boolean {
  if (isAfter(start, rangeEnd)) return false;
  if (isBefore(end, rangeStart)) return false;
  return true;
}

function clampStart(date: Date, minDate: Date): Date {
  return isBefore(date, minDate) ? minDate : date;
}

function clampEnd(date: Date, maxDate: Date): Date {
  return isAfter(date, maxDate) ? maxDate : date;
}

function normalizeEvents(events: CalendarEvent[]): NormalizedEvent[] {
  return events.map((event) => {
    const start = parseISO(event.startDate);
    const end = parseISO(event.endDate ?? event.startDate);
    const isRange = event.type === 'sprint' || event.type === 'qa' || event.type === 'holiday';
    const isPoint = event.type === 'release' || event.type === 'demo';
    return { event, start, end, isRange, isPoint };
  });
}

export function buildMonthLayout(days: Date[], events: CalendarEvent[]): MonthLayout {
  const normalizedEvents = normalizeEvents(events);
  const dayLayouts: Record<string, DayLayout> = {};
  const numWeeks = Math.ceil(days.length / 7);
  const weekHeights: number[] = [];

  for (const day of days) {
    const key = dateKey(day);
    const pointEvents = normalizedEvents
      .filter(({ isPoint, start, end }) => isPoint && intersects(start, end, day, day))
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .map(({ event }) => event);

    dayLayouts[key] = {
      pointEvents,
      rangePlacements: [],
    };
  }

  for (let week = 0; week < numWeeks; week++) {
    const weekDays = days.slice(week * 7, week * 7 + 7);
    if (weekDays.length === 0) {
      weekHeights.push(CALENDAR_LAYOUT.MIN_CELL_HEIGHT);
      continue;
    }

    const weekStart = weekDays[0];
    const weekEnd = weekDays[weekDays.length - 1];

    const weekRangeEvents = normalizedEvents
      .filter(({ isRange, start, end }) => isRange && intersects(start, end, weekStart, weekEnd))
      .sort((a, b) => {
        const startDiff = a.start.getTime() - b.start.getTime();
        if (startDiff !== 0) return startDiff;

        const aDuration = a.end.getTime() - a.start.getTime();
        const bDuration = b.end.getTime() - b.start.getTime();
        if (aDuration !== bDuration) return bDuration - aDuration;

        return a.event.title.localeCompare(b.event.title, 'ko');
      });

    const laneEnds: Date[] = [];
    const weekPlacementByEventId: Record<string, WeekLanePlacement> = {};

    for (const weekEvent of weekRangeEvents) {
      const clampedStart = clampStart(weekEvent.start, weekStart);
      const clampedEnd = clampEnd(weekEvent.end, weekEnd);

      let laneIndex = laneEnds.findIndex((laneEnd) => isAfter(clampedStart, laneEnd));
      if (laneIndex < 0) {
        laneIndex = laneEnds.length;
        laneEnds.push(clampedEnd);
      } else {
        laneEnds[laneIndex] = clampedEnd;
      }

      weekPlacementByEventId[weekEvent.event.id] = {
        laneIndex,
        segmentStart: clampedStart,
        segmentEnd: clampedEnd,
      };
    }

    for (const day of weekDays) {
      const key = dateKey(day);
      const rangePlacements: RangePlacement[] = [];

      for (const weekEvent of weekRangeEvents) {
        if (!intersects(weekEvent.start, weekEvent.end, day, day)) continue;

        const weekPlacement = weekPlacementByEventId[weekEvent.event.id];
        const laneIndex = weekPlacement.laneIndex;
        const isStart = isEqual(weekEvent.start, day);
        const isEnd = isEqual(weekEvent.end, day);
        const isSegmentStart = isEqual(weekPlacement.segmentStart, day);
        const segmentSpanDays = differenceInCalendarDays(weekPlacement.segmentEnd, weekPlacement.segmentStart) + 1;
        rangePlacements.push({
          event: weekEvent.event,
          laneIndex,
          isStart,
          isEnd,
          isSingle: isStart && isEnd,
          isSegmentStart,
          segmentSpanDays,
        });
      }

      rangePlacements.sort((a, b) => a.laneIndex - b.laneIndex);
      dayLayouts[key].rangePlacements = rangePlacements;
    }

    const weekHeight = weekDays.reduce<number>((maxHeight, day) => {
      const key = dateKey(day);
      const dayLayout = dayLayouts[key];
      const hasPoint = dayLayout.pointEvents.length > 0;
      const rangeTop = hasPoint ? CALENDAR_LAYOUT.RANGE_TOP_WITH_POINT : CALENDAR_LAYOUT.RANGE_TOP_WITHOUT_POINT;
      const maxLaneIndex = dayLayout.rangePlacements.reduce(
        (maxLane, placement) => Math.max(maxLane, placement.laneIndex),
        -1
      );
      const laneCount = maxLaneIndex + 1;
      const rangeHeight = laneCount > 0
        ? laneCount * CALENDAR_LAYOUT.RANGE_BAR_HEIGHT + (laneCount - 1) * CALENDAR_LAYOUT.RANGE_LANE_GAP
        : 0;
      const requiredHeight = rangeTop + rangeHeight + CALENDAR_LAYOUT.CELL_BOTTOM_PADDING;
      return Math.max(maxHeight, requiredHeight);
    }, Number(CALENDAR_LAYOUT.MIN_CELL_HEIGHT));

    weekHeights.push(Math.max(weekHeight, CALENDAR_LAYOUT.MIN_CELL_HEIGHT));
  }

  return { dayLayouts, weekHeights };
}

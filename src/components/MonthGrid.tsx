import { useState, useCallback, useMemo } from 'react';
import { format, isAfter, isBefore } from 'date-fns';
import type { CalendarEvent } from '../types';
import { getMonthDays, getMonthLabel, formatDateForInput, getEventsForDate } from '../utils/calendar';
import { DayCell } from './DayCell';

interface MonthGridProps {
  monthStr: string;
  events: CalendarEvent[];
  enableDragCreate?: boolean;
  onDragCreate?: (startDate: string, endDate: string) => void;
  onEventClick?: (event: CalendarEvent) => void;
}

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
const BASE_CELL_HEIGHT = 28; // Height for day number + gap before event bars
const EVENT_HEIGHT = 20; // Height per event bar (18px + 2px gap)

export function MonthGrid({ monthStr, events, enableDragCreate, onDragCreate, onEventClick }: MonthGridProps) {
  const days = getMonthDays(monthStr);
  const monthLabel = getMonthLabel(monthStr);

  // Calculate the max number of range events per row (week), accounting for point events
  const rowHeights = useMemo(() => {
    const heights: number[] = [];
    const numWeeks = Math.ceil(days.length / 7);

    for (let week = 0; week < numWeeks; week++) {
      let maxEvents = 0;
      let hasPointEvent = false;
      for (let day = 0; day < 7; day++) {
        const idx = week * 7 + day;
        if (idx < days.length) {
          const dayEvents = getEventsForDate(days[idx], events);
          const rangeEvents = dayEvents.filter(e => e.type === 'sprint' || e.type === 'qa' || e.type === 'holiday');
          const pointEvents = dayEvents.filter(e => e.type === 'release' || e.type === 'demo');
          maxEvents = Math.max(maxEvents, rangeEvents.length);
          if (pointEvents.length > 0) hasPointEvent = true;
        }
      }
      // Add extra height for point event title if present
      const pointEventOffset = hasPointEvent ? 12 : 0;
      heights.push(BASE_CELL_HEIGHT + pointEventOffset + maxEvents * EVENT_HEIGHT);
    }
    return heights;
  }, [days, events]);
  
  const [dragStart, setDragStart] = useState<Date | null>(null);
  const [dragEnd, setDragEnd] = useState<Date | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = useCallback((date: Date) => {
    if (!enableDragCreate) return;
    setDragStart(date);
    setDragEnd(date);
    setIsDragging(true);
  }, [enableDragCreate]);

  const handleDragEnter = useCallback((date: Date) => {
    if (!isDragging || !enableDragCreate) return;
    setDragEnd(date);
  }, [isDragging, enableDragCreate]);

  const handleDragEnd = useCallback(() => {
    if (!isDragging || !dragStart || !dragEnd || !onDragCreate) {
      setIsDragging(false);
      setDragStart(null);
      setDragEnd(null);
      return;
    }

    const start = isBefore(dragStart, dragEnd) ? dragStart : dragEnd;
    const end = isAfter(dragStart, dragEnd) ? dragStart : dragEnd;
    
    onDragCreate(formatDateForInput(start), formatDateForInput(end));
    
    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
  }, [isDragging, dragStart, dragEnd, onDragCreate]);

  const isInDragRange = useCallback((date: Date): boolean => {
    if (!isDragging || !dragStart || !dragEnd) return false;
    
    const start = isBefore(dragStart, dragEnd) ? dragStart : dragEnd;
    const end = isAfter(dragStart, dragEnd) ? dragStart : dragEnd;
    
    return !isBefore(date, start) && !isAfter(date, end);
  }, [isDragging, dragStart, dragEnd]);

  return (
    <div
      className="min-w-[260px]"
      onMouseLeave={() => isDragging && handleDragEnd()}
    >
      {/* Month header */}
      <h3 className="text-center font-bold text-base text-slate-700 mb-3 pb-2 border-b border-slate-200">
        {monthLabel}
      </h3>

      {/* Weekday headers */}
      <div className="grid grid-cols-7">
        {WEEKDAY_LABELS.map((label, idx) => (
          <div
            key={label}
            className={`text-center text-[10px] font-semibold py-1 ${
              idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : 'text-slate-400'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Days grid - NO gaps for connected events */}
      <div className="grid grid-cols-7">
        {days.map((day, idx) => {
          const weekIndex = Math.floor(idx / 7);
          const rowHeight = rowHeights[weekIndex];
          return (
            <DayCell
              key={format(day, 'yyyy-MM-dd')}
              date={day}
              monthStr={monthStr}
              events={events}
              onDragStart={enableDragCreate ? handleDragStart : undefined}
              onDragEnter={enableDragCreate ? handleDragEnter : undefined}
              onDragEnd={enableDragCreate ? handleDragEnd : undefined}
              onEventClick={onEventClick}
              isDragging={isDragging}
              isInDragRange={isInDragRange(day)}
              minHeight={rowHeight}
            />
          );
        })}
      </div>
    </div>
  );
}

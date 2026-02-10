import { useState, useCallback, useMemo } from 'react';
import { format, isAfter, isBefore } from 'date-fns';
import type { CalendarEvent } from '../types';
import { getMonthDays, getMonthLabel, formatDateForInput } from '../utils/calendar';
import { buildMonthLayout } from '../utils/monthLayout';
import { DayCell } from './DayCell';

interface MonthGridProps {
  monthStr: string;
  events: CalendarEvent[];
  enableDragCreate?: boolean;
  onDragCreate?: (startDate: string, endDate: string) => void;
  onEventClick?: (event: CalendarEvent) => void;
}

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

export function MonthGrid({ monthStr, events, enableDragCreate, onDragCreate, onEventClick }: MonthGridProps) {
  const days = getMonthDays(monthStr);
  const monthLabel = getMonthLabel(monthStr);

  const monthLayout = useMemo(() => buildMonthLayout(days, events), [days, events]);
  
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
          const key = format(day, 'yyyy-MM-dd');
          const weekIndex = Math.floor(idx / 7);
          const rowHeight = monthLayout.weekHeights[weekIndex];
          const dayLayout = monthLayout.dayLayouts[key];
          return (
            <DayCell
              key={key}
              date={day}
              monthStr={monthStr}
              rangePlacements={dayLayout.rangePlacements}
              pointEvents={dayLayout.pointEvents}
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

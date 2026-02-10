import { format, getDay } from 'date-fns';
import type { CalendarEvent } from '../types';
import { DEFAULT_EVENT_COLORS } from '../types';
import {
  getEventsForDate,
  isEventStart,
  isEventEnd,
  isInMonth,
} from '../utils/calendar';
import clsx from 'clsx';

interface DayCellProps {
  date: Date;
  monthStr: string;
  events: CalendarEvent[];
  onDragStart?: (date: Date) => void;
  onDragEnter?: (date: Date) => void;
  onDragEnd?: () => void;
  onEventClick?: (event: CalendarEvent) => void;
  isDragging?: boolean;
  isInDragRange?: boolean;
  minHeight?: number;
}

const WEEKDAY_COLORS: Record<number, string> = {
  0: 'text-red-500',    // Sunday
  6: 'text-blue-500',   // Saturday
};

export function DayCell({
  date,
  monthStr,
  events,
  onDragStart,
  onDragEnter,
  onDragEnd,
  onEventClick,
  isDragging,
  isInDragRange,
  minHeight,
}: DayCellProps) {
  const dayOfWeek = getDay(date);
  const dayNumber = format(date, 'd');
  const isCurrentMonth = isInMonth(date, monthStr);
  const dayEvents = getEventsForDate(date, events);

  // Separate range events (sprint, qa, holiday) and point events (release, demo)
  const rangeEvents = dayEvents.filter(e => e.type === 'sprint' || e.type === 'qa' || e.type === 'holiday');
  const pointEvents = dayEvents.filter(e => e.type === 'release' || e.type === 'demo');

  const handleMouseDown = (e: React.MouseEvent) => {
    // Don't start drag if clicking on an event
    if ((e.target as HTMLElement).closest('.event-bar')) return;
    
    e.preventDefault();
    if (onDragStart && isCurrentMonth) {
      onDragStart(date);
    }
  };

  const handleMouseEnter = () => {
    if (onDragEnter && isDragging && isCurrentMonth) {
      onDragEnter(date);
    }
  };

  const handleMouseUp = () => {
    if (onDragEnd) {
      onDragEnd();
    }
  };

  const handleEventClick = (e: React.MouseEvent, event: CalendarEvent) => {
    e.stopPropagation();
    if (onEventClick) {
      onEventClick(event);
    }
  };

  return (
    <div
      className={clsx(
        'day-cell relative flex flex-col items-center justify-start pt-1 text-sm',
        !isCurrentMonth && 'opacity-30',
        onDragStart && isCurrentMonth && 'selectable',
        isInDragRange && 'selected'
      )}
      style={{ minHeight: minHeight ? `${minHeight}px` : '56px' }}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
      onMouseUp={handleMouseUp}
    >
      {/* Date number - white text when point event is present */}
      <span
        className={clsx(
          'relative z-10 font-medium text-[11px]',
          pointEvents.length > 0
            ? 'flex items-center justify-center w-5 h-5 rounded-full text-white'
            : WEEKDAY_COLORS[dayOfWeek]
        )}
        style={pointEvents.length > 0 ? {
          backgroundColor: pointEvents[0].color || DEFAULT_EVENT_COLORS[pointEvents[0].type],
        } : undefined}
      >
        {dayNumber}
      </span>

      {/* Point event title - displayed below the marker */}
      {pointEvents.length > 0 && (
        <span
          className="absolute text-[8px] font-medium text-slate-600 whitespace-nowrap z-10 left-1/2 -translate-x-1/2"
          style={{ top: '22px' }}
        >
          {pointEvents[0].title}
        </span>
      )}

      {/* Event bars - overflow visible to show full title */}
      {rangeEvents.map((event, idx) => {
        const isStart = isEventStart(date, event);
        const isEnd = isEventEnd(date, event);
        const isSingle = isStart && isEnd;
        const eventColor = event.color || DEFAULT_EVENT_COLORS[event.type];
        // Adjust top position: account for point event title if present
        const baseTop = pointEvents.length > 0 ? 38 : 26;

        return (
          <div
            key={event.id}
            className={clsx(
              'event-bar cursor-pointer hover:brightness-90 transition-all',
              isSingle && 'single',
              isStart && !isSingle && 'start',
              isEnd && !isSingle && 'end'
            )}
            style={{
              backgroundColor: eventColor,
              top: `${baseTop + idx * 20}px`,
            }}
            onClick={(e) => handleEventClick(e, event)}
          >
            {isStart && (
              <span
                className="event-title-text whitespace-nowrap"
                style={{
                  textShadow: '0 1px 1px rgba(0,0,0,0.2)',
                }}
              >
                {event.title}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

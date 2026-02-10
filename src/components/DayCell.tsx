import { format, getDay } from 'date-fns';
import type { CalendarEvent } from '../types';
import { DEFAULT_EVENT_COLORS } from '../types';
import { isInMonth } from '../utils/calendar';
import { CALENDAR_LAYOUT, type RangePlacement } from '../utils/monthLayout';
import clsx from 'clsx';

interface DayCellProps {
  date: Date;
  monthStr: string;
  rangePlacements: RangePlacement[];
  pointEvents: CalendarEvent[];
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
  rangePlacements,
  pointEvents,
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
  const primaryPointEvent = pointEvents[0];
  const hiddenPointEventCount = Math.max(0, pointEvents.length - 1);
  const rangeTop = pointEvents.length > 0
    ? CALENDAR_LAYOUT.RANGE_TOP_WITH_POINT
    : CALENDAR_LAYOUT.RANGE_TOP_WITHOUT_POINT;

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
          'relative z-10 font-semibold text-[10px] leading-none',
          primaryPointEvent
            ? 'inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full text-white'
            : WEEKDAY_COLORS[dayOfWeek]
        )}
        style={primaryPointEvent ? {
          backgroundColor: primaryPointEvent.color || DEFAULT_EVENT_COLORS[primaryPointEvent.type],
        } : undefined}
      >
        {dayNumber}
      </span>

      {/* Point event title row - separate from range bars */}
      {primaryPointEvent && (
        <div
          className="absolute z-10 left-1/2 -translate-x-1/2 max-w-[96%] flex items-center justify-center gap-1"
          style={{ top: '24px' }}
        >
          <span
            className="text-[10px] font-medium text-slate-600 leading-none truncate max-w-[72px] mt-0.5"
            title={primaryPointEvent.title}
          >
            {primaryPointEvent.title}
          </span>
          {hiddenPointEventCount > 0 && (
            <span className="text-[7px] font-semibold text-slate-500 leading-none">
              +{hiddenPointEventCount}
            </span>
          )}
        </div>
      )}

      {/* Range event bars */}
      {rangePlacements.map((placement) => {
        const { event, laneIndex, isStart, isEnd, isSingle, isSegmentStart, segmentSpanDays } = placement;
        const eventColor = event.color || DEFAULT_EVENT_COLORS[event.type];
        const labelWidth = `calc(${segmentSpanDays * 100}% - 4px)`;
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
              top: `${rangeTop + laneIndex * (CALENDAR_LAYOUT.RANGE_BAR_HEIGHT + CALENDAR_LAYOUT.RANGE_LANE_GAP)}px`,
              height: `${CALENDAR_LAYOUT.RANGE_BAR_HEIGHT}px`,
            }}
            onClick={(e) => handleEventClick(e, event)}
            title={event.title}
          >
            {isSegmentStart && (
              <span
                className="event-title-text"
                style={{
                  textShadow: '0 1px 1px rgba(0,0,0,0.2)',
                  width: labelWidth,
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

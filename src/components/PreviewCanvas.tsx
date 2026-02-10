import { Trash2 } from 'lucide-react';
import type { CalendarEvent, CalendarConfig } from '../types';
import { DEFAULT_EVENT_COLORS, EVENT_TYPE_CONFIG } from '../types';
import { getMonthsInRange, sortEventsByDate } from '../utils/calendar';
import { MonthGrid } from './MonthGrid';

interface PreviewCanvasProps {
  config: CalendarConfig;
  events: CalendarEvent[];
  enableDragCreate?: boolean;
  onDragCreate?: (startDate: string, endDate: string) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onDeleteEvent?: (id: string) => void;
}

export function PreviewCanvas({
  config,
  events,
  enableDragCreate,
  onDragCreate,
  onEventClick,
  onDeleteEvent
}: PreviewCanvasProps) {
  const months = getMonthsInRange(config.startMonth, config.endMonth);
  const sortedEvents = sortEventsByDate(events, true); // ascending by start date

  return (
    <div
      id="capture-target"
      className="p-8 rounded-2xl flex flex-col items-start"
      style={{ background: 'linear-gradient(to bottom right, #f8fafc, #f1f5f9)' }}
    >
      {/* Calendar title */}
      {config.title && (
        <h1 className="text-3xl font-bold text-center text-slate-800 mb-6 font-['Pretendard']">
          {config.title}
        </h1>
      )}

      {/* Main content: Event list (left) + Calendar (right) - height fits content */}
      <div className="flex flex-row gap-4 w-full">
        {/* Event list - left side, compact column layout */}
        {sortedEvents.length > 0 && (
          <div className="event-list-panel flex-shrink-0 w-48">
            <div className="bg-white rounded-lg border border-slate-200 p-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                등록된 일정 ({sortedEvents.length})
              </h4>
              <div className="flex flex-col gap-1">
                {sortedEvents.map(event => (
                  <div
                    key={event.id}
                    className="group flex items-start gap-2 p-1.5 rounded hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => onEventClick && onEventClick(event)}
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                      style={{ backgroundColor: event.color || DEFAULT_EVENT_COLORS[event.type] }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-semibold text-slate-800">{event.title}</div>
                      <div className="text-[9px] text-slate-400">
                        {EVENT_TYPE_CONFIG[event.type].label}
                      </div>
                      <div className="text-[9px] text-slate-500">
                        {event.startDate.slice(5)}
                        {event.endDate && event.endDate !== event.startDate ? ` ~ ${event.endDate.slice(5)}` : ''}
                      </div>
                    </div>

                    {/* Delete button - hidden from capture */}
                    {onDeleteEvent && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('정말 삭제하시겠습니까?')) {
                            onDeleteEvent(event.id);
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all"
                        data-html2canvas-ignore="true"
                        title="일정 삭제"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Month grids container - unified white background for continuous timeline look */}
        <div className="flex-1 min-w-0 bg-white rounded-lg border border-slate-200 p-4 h-fit">
          <div className="flex gap-2 justify-center flex-nowrap">
            {months.map(month => (
              <MonthGrid
                key={month}
                monthStr={month}
                events={events}
                enableDragCreate={enableDragCreate}
                onDragCreate={onDragCreate}
                onEventClick={onEventClick}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
